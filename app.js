const TESTS = [
  { id: "cap-vocabulary-grammar", group: "CAP", groupZh: "國中教育會考", zh: "字彙與文法", en: "Vocabulary & Grammar", code: "CAP · 01", file: "cap/vocabulary-grammar.html", color: "#ff9c54" },
  { id: "cap-listening", group: "CAP", groupZh: "國中教育會考", zh: "英語聽力", en: "Listening", code: "CAP · 02", file: "cap/listening.html", color: "#ffc15a" },
  { id: "cap-reading", group: "CAP", groupZh: "國中教育會考", zh: "閱讀理解", en: "Reading", code: "CAP · 03", file: "cap/reading.html", color: "#ff7a68" },
  { id: "gsat-vocabulary", group: "GSAT", groupZh: "大學學科能力測驗", zh: "學測字彙", en: "Vocabulary", code: "GSAT · 01", file: "gsat/vocabulary.html", color: "#6ed6d0" },
  { id: "gsat-comprehensive", group: "GSAT", groupZh: "大學學科能力測驗", zh: "綜合測驗", en: "Comprehensive", code: "GSAT · 02", file: "gsat/comprehensive.html", color: "#69b8eb" },
  { id: "gsat-cloze", group: "GSAT", groupZh: "大學學科能力測驗", zh: "文意選填", en: "Cloze", code: "GSAT · 03", file: "gsat/cloze.html", color: "#9f91ec" },
  { id: "gsat-reading", group: "GSAT", groupZh: "大學學科能力測驗", zh: "閱讀測驗", en: "Reading", code: "GSAT · 04", file: "gsat/reading.html", color: "#d790df" },
  { id: "toefl-junior", group: "TOEFL JR.", groupZh: "TOEFL Junior 模擬測驗", zh: "三回模擬測驗", en: "Mock Tests", code: "TFJ · 01", file: "toefl-junior/index.html", color: "#f1bd4d" }
];

const state = {
  test: "cap-vocabulary-grammar",
  loadTimer: null,
  resizeObserver: null
};

const el = {
  tabs: document.querySelector("#testTabs"),
  stage: document.querySelector("#testStage"),
  frame: document.querySelector("#testFrame"),
  loading: document.querySelector("#loadingState"),
  error: document.querySelector("#errorState"),
  retry: document.querySelector("#retryButton"),
  activeCode: document.querySelector("#activeCode"),
  activeName: document.querySelector("#activeName"),
  activeCollection: document.querySelector("#activeCollection")
};

function requestedTest() {
  const requested = new URLSearchParams(location.search).get("test");
  return TESTS.some(test => test.id === requested) ? requested : TESTS[0].id;
}

function renderTabs() {
  el.tabs.innerHTML = TESTS.map(test => `
    <button
      class="test-tab"
      id="tab-${test.id}"
      type="button"
      role="tab"
      aria-controls="testStage"
      aria-selected="${state.test === test.id}"
      tabindex="${state.test === test.id ? "0" : "-1"}"
      data-test="${test.id}"
      style="--test-color:${test.color}"
    >
      <span class="test-code" aria-hidden="true">${test.group}</span>
      <span><strong>${test.zh}</strong><small>${test.en}</small></span>
    </button>
  `).join("");
  el.stage.setAttribute("aria-labelledby", `tab-${state.test}`);
}

function updateURL(testId, push) {
  const url = new URL(location.href);
  url.searchParams.set("test", testId);
  history[push ? "pushState" : "replaceState"]({ test: testId }, "", url);
}

function setStageState(mode) {
  el.loading.hidden = mode !== "loading";
  el.error.hidden = mode !== "error";
  el.frame.hidden = mode !== "ready";
  el.stage.setAttribute("aria-busy", String(mode === "loading"));
}

function disconnectFrameObserver() {
  if (!state.resizeObserver) return;
  state.resizeObserver.disconnect();
  state.resizeObserver = null;
}

function syncFrameHeight() {
  try {
    const frameDocument = el.frame.contentDocument;
    if (!frameDocument?.documentElement || !frameDocument.body) return;
    const height = Math.max(frameDocument.documentElement.scrollHeight, frameDocument.body.scrollHeight, 760);
    el.frame.style.height = `${height}px`;
  } catch (error) {
    el.frame.style.height = "960px";
  }
}

function observeFrameSize() {
  disconnectFrameObserver();
  try {
    const frameDocument = el.frame.contentDocument;
    if (!frameDocument?.body || !("ResizeObserver" in window)) return;
    state.resizeObserver = new ResizeObserver(syncFrameHeight);
    state.resizeObserver.observe(frameDocument.body);
  } catch (error) {
    disconnectFrameObserver();
  }
}

function loadTest(testId, options = {}) {
  const { push = true, moveToStage = false, force = false } = options;
  const test = TESTS.find(item => item.id === testId) || TESTS[0];
  const sameTest = state.test === test.id;
  state.test = test.id;
  renderTabs();
  el.activeCode.textContent = test.code;
  el.activeName.textContent = `${test.zh} · ${test.en}`;
  el.activeCollection.textContent = `${test.group} ${test.groupZh}`;
  el.frame.title = `${test.group} ${test.zh}測驗`;
  document.title = `${test.zh} ${test.en}｜Standard Tests`;
  updateURL(test.id, push);

  if (!sameTest || force || !el.frame.getAttribute("src")) {
    clearTimeout(state.loadTimer);
    disconnectFrameObserver();
    setStageState("loading");
    el.frame.style.height = "760px";
    const source = force ? `${test.file}?reload=${Date.now()}` : test.file;
    el.frame.setAttribute("src", source);
    state.loadTimer = setTimeout(() => setStageState("error"), 15000);
  }

  if (moveToStage) {
    el.stage.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  }
}

function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

el.tabs.addEventListener("click", event => {
  const button = event.target.closest("[data-test]");
  if (!button) return;
  loadTest(button.dataset.test, { push: true, moveToStage: true });
});

el.tabs.addEventListener("keydown", event => {
  const currentIndex = TESTS.findIndex(test => test.id === state.test);
  let nextIndex = currentIndex;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % TESTS.length;
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + TESTS.length) % TESTS.length;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = TESTS.length - 1;
  if (nextIndex === currentIndex) return;
  event.preventDefault();
  const nextTest = TESTS[nextIndex];
  loadTest(nextTest.id, { push: true });
  document.querySelector(`#tab-${nextTest.id}`)?.focus();
});

el.frame.addEventListener("load", () => {
  clearTimeout(state.loadTimer);
  setStageState("ready");
  syncFrameHeight();
  observeFrameSize();
});

el.frame.addEventListener("error", () => {
  clearTimeout(state.loadTimer);
  setStageState("error");
});

el.retry.addEventListener("click", () => loadTest(state.test, { push: false, force: true }));
window.addEventListener("popstate", () => loadTest(requestedTest(), { push: false }));
window.addEventListener("resize", syncFrameHeight);

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    revealObserver.unobserve(entry.target);
  });
}, { threshold: .1 });

document.querySelectorAll(".reveal").forEach(item => revealObserver.observe(item));
loadTest(requestedTest(), { push: false, force: true });
