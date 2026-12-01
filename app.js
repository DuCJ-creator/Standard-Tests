const EXAMS = [
  { id: "cap", code: "CAP", zh: "國中教育會考", en: "Comprehensive Assessment Program", color: "#ff9254" },
  { id: "gsat", code: "GSAT", zh: "大學學科能力測驗", en: "General Scholastic Ability Test", color: "#69c7df" },
  { id: "toefl-junior", code: "TOEFL JR.", zh: "TOEFL Junior", en: "English proficiency mock tests", color: "#f1bd4d" }
];

const TESTS = [
  { id: "cap-vocabulary-grammar", exam: "cap", zh: "字彙與文法", en: "Vocabulary & Grammar", code: "CAP · 01", file: "cap/vocabulary-grammar.html", color: "#ff9c54" },
  { id: "cap-listening", exam: "cap", zh: "英語聽力", en: "Listening", code: "CAP · 02", file: "cap/listening.html", color: "#ffc15a" },
  { id: "cap-reading", exam: "cap", zh: "閱讀理解", en: "Reading", code: "CAP · 03", file: "cap/reading.html", color: "#ff7a68" },
  { id: "gsat-vocabulary", exam: "gsat", zh: "學測字彙", en: "Vocabulary", code: "GSAT · 01", file: "gsat/vocabulary.html", color: "#6ed6d0" },
  { id: "gsat-comprehensive", exam: "gsat", zh: "綜合測驗", en: "Comprehensive", code: "GSAT · 02", file: "gsat/comprehensive.html", color: "#69b8eb" },
  { id: "gsat-cloze", exam: "gsat", zh: "文意選填", en: "Cloze", code: "GSAT · 03", file: "gsat/cloze.html", color: "#9f91ec" },
  { id: "gsat-reading", exam: "gsat", zh: "閱讀測驗", en: "Reading", code: "GSAT · 04", file: "gsat/reading.html", color: "#d790df" },
  { id: "toefl-junior", exam: "toefl-junior", zh: "三回模擬測驗", en: "Mock Tests", code: "TFJ · 01", file: "toefl-junior/index.html", color: "#f1bd4d" }
];

const state = {
  exam: "cap",
  test: "cap-vocabulary-grammar",
  loadTimer: null,
  resizeObserver: null
};

const el = {
  examTabs: document.querySelector("#examTabs"),
  examPanel: document.querySelector("#examPanel"),
  tabs: document.querySelector("#testTabs"),
  stage: document.querySelector("#testStage"),
  frame: document.querySelector("#testFrame"),
  loading: document.querySelector("#loadingState"),
  error: document.querySelector("#errorState"),
  retry: document.querySelector("#retryButton"),
  activeCode: document.querySelector("#activeCode"),
  activeName: document.querySelector("#activeName"),
  activeCollection: document.querySelector("#activeCollection"),
  activeExamLabel: document.querySelector("#activeExamLabel"),
  activeExamDescription: document.querySelector("#activeExamDescription")
};

function requestedTest() {
  const requested = new URLSearchParams(location.search).get("test");
  if (TESTS.some(test => test.id === requested)) return requested;
  const requestedExam = new URLSearchParams(location.search).get("exam");
  return TESTS.find(test => test.exam === requestedExam)?.id || TESTS[0].id;
}

function testsForExam(examId) {
  return TESTS.filter(test => test.exam === examId);
}

function renderExamTabs() {
  el.examTabs.innerHTML = EXAMS.map(exam => {
    const count = testsForExam(exam.id).length;
    return `
      <button
        class="exam-tab"
        id="exam-tab-${exam.id}"
        type="button"
        role="tab"
        aria-controls="examPanel"
        aria-selected="${state.exam === exam.id}"
        tabindex="${state.exam === exam.id ? "0" : "-1"}"
        data-exam="${exam.id}"
        style="--exam-color:${exam.color}"
      >
        <span class="exam-code">${exam.code}</span>
        <span class="exam-copy"><strong>${exam.zh}</strong><small>${exam.en}</small></span>
        <span class="exam-count">${count}<small>項練習</small></span>
      </button>
    `;
  }).join("");
  el.examPanel.setAttribute("aria-labelledby", `exam-tab-${state.exam}`);
}

function renderTestTabs() {
  const examTests = testsForExam(state.exam);
  el.tabs.style.setProperty("--test-count", examTests.length);
  el.tabs.innerHTML = examTests.map(test => `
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
      <span class="test-code" aria-hidden="true">${test.code.split(" · ")[1]}</span>
      <span><strong>${test.zh}</strong><small>${test.en}</small></span>
    </button>
  `).join("");
  el.stage.setAttribute("aria-labelledby", `tab-${state.test}`);
}

function updateURL(examId, testId, push) {
  const url = new URL(location.href);
  url.searchParams.set("exam", examId);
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
  const exam = EXAMS.find(item => item.id === test.exam) || EXAMS[0];
  const sameTest = state.test === test.id;
  state.exam = exam.id;
  state.test = test.id;
  renderExamTabs();
  renderTestTabs();
  el.activeExamLabel.textContent = exam.code;
  const examCount = testsForExam(exam.id).length;
  el.activeExamDescription.textContent = `${exam.zh} · ${examCount} 個練習工作區`;
  el.tabs.setAttribute("aria-label", `選擇 ${exam.code} 練習`);
  el.activeCode.textContent = test.code;
  el.activeName.textContent = `${test.zh} · ${test.en}`;
  el.activeCollection.textContent = `${exam.code} ${exam.zh}`;
  el.frame.title = `${exam.code} ${test.zh}測驗`;
  document.title = `${test.zh} ${test.en}｜Standard Tests`;
  updateURL(exam.id, test.id, push);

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

el.examTabs.addEventListener("click", event => {
  const button = event.target.closest("[data-exam]");
  if (!button || button.dataset.exam === state.exam) return;
  const firstTest = testsForExam(button.dataset.exam)[0];
  loadTest(firstTest.id, { push: true, moveToStage: false });
});

el.examTabs.addEventListener("keydown", event => {
  const focusedExam = event.target.closest("[data-exam]")?.dataset.exam || state.exam;
  const focusedIndex = EXAMS.findIndex(exam => exam.id === focusedExam);
  let nextIndex = focusedIndex;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (focusedIndex + 1) % EXAMS.length;
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (focusedIndex - 1 + EXAMS.length) % EXAMS.length;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = EXAMS.length - 1;
  if (nextIndex === focusedIndex) return;
  event.preventDefault();
  const nextExam = EXAMS[nextIndex];
  document.querySelector(`#exam-tab-${nextExam.id}`)?.focus();
});

el.tabs.addEventListener("click", event => {
  const button = event.target.closest("[data-test]");
  if (!button) return;
  loadTest(button.dataset.test, { push: true, moveToStage: true });
});

el.tabs.addEventListener("keydown", event => {
  const examTests = testsForExam(state.exam);
  const focusedTest = event.target.closest("[data-test]")?.dataset.test || state.test;
  const focusedIndex = examTests.findIndex(test => test.id === focusedTest);
  let nextIndex = focusedIndex;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (focusedIndex + 1) % examTests.length;
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (focusedIndex - 1 + examTests.length) % examTests.length;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = examTests.length - 1;
  if (nextIndex === focusedIndex) return;
  event.preventDefault();
  const nextTest = examTests[nextIndex];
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
