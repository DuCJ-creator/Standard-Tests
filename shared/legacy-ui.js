(function () {
  let dismissTimer;

  window.showNotice = function (message) {
    let notice = document.querySelector("#testNotice");
    if (!notice) {
      notice = document.createElement("div");
      notice.id = "testNotice";
      notice.setAttribute("role", "status");
      notice.setAttribute("aria-live", "polite");
      Object.assign(notice.style, {
        position: "fixed",
        inset: "auto 16px 16px 16px",
        zIndex: "9999",
        maxWidth: "620px",
        margin: "0 auto",
        padding: "14px 18px",
        border: "1px solid rgba(255,255,255,.18)",
        borderRadius: "14px",
        background: "#18213e",
        color: "#fff",
        boxShadow: "0 16px 42px rgba(0,0,0,.28)",
        font: "600 15px/1.55 system-ui, sans-serif"
      });
      document.body.appendChild(notice);
    }

    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => {
      notice.hidden = true;
    }, 6000);
  };
})();
