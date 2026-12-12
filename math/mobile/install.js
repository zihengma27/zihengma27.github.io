(() => {
  const dialog = document.querySelector("#get-mak");
  const buttons = [...dialog.querySelectorAll("[data-os]")];
  const offline = dialog.querySelector("#offline-status");
  const response = dialog.querySelector("#install-response");
  const install = dialog.querySelector("#prompt-install");
  const desktopApp = location.hostname === "math-atlas.invalid";
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const platform = apple ? "ios" : /Android/i.test(navigator.userAgent) ? "android" : "windows";
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  let promptEvent;
  function select(os) {
    for (const button of buttons) {
      const active = button.dataset.os === os;
      button.setAttribute("aria-pressed", active);
      document.getElementById(button.getAttribute("aria-controls")).hidden = !active;
    }
    install.hidden = !(promptEvent && platform === "android" && !standalone);
    response.textContent = standalone && os === platform ? "mak 已在独立窗口中运行。" : "";
  }
  function route() {
    const os = location.hash.slice(1);
    if (os !== "install" && !buttons.some(b => b.dataset.os === os)) {
      if (dialog.open) dialog.close();
      return;
    }
    select(os === "install" ? platform : os);
    if (!dialog.open) dialog.showModal();
  }
  for (const button of buttons) button.onclick = () => select(button.dataset.os);
  function close() {
    history.replaceState(null, "", location.pathname + location.search);
    dialog.close();
  }
  dialog.querySelector(".close").onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  window.addEventListener("hashchange", route);
  route();

  document.querySelector("#copy-site").onclick = async event => {
    const label = event.currentTarget;
    const site = dialog.querySelector(".install-link a");
    try {
      await navigator.clipboard.writeText(site.href);
      label.textContent = "已复制";
      setTimeout(() => { label.textContent = "复制网址"; }, 2200);
    } catch {
      site.textContent = site.href;
      response.textContent = "请长按或选中网址复制。";
    }
  };

  window.addEventListener("beforeinstallprompt", e => {
    if (platform !== "android" || standalone) return;
    e.preventDefault();
    promptEvent = e;
    install.hidden = false;
  });
  install.onclick = async () => {
    if (!promptEvent) return;
    const event = promptEvent;
    promptEvent = null;
    install.hidden = true;
    try {
      await event.prompt();
      const { outcome } = await event.userChoice;
      if (outcome === "dismissed") response.textContent = "已取消，也可以从浏览器菜单安装。";
    } catch {
      response.textContent = "请从浏览器菜单安装。";
    }
  };
  window.addEventListener("appinstalled", () => {
    install.hidden = true;
    promptEvent = null;
    response.textContent = "安装完成，可从主屏幕打开 mak。";
  });

  if (desktopApp) {
    offline.textContent = "Windows 版已内置图鉴内容。";
    return;
  }
  if (!("serviceWorker" in navigator) || !window.isSecureContext) {
    offline.textContent = "当前浏览器无法启用离线使用。";
    return;
  }
  offline.textContent = "正在准备本机的离线内容…";
  function failure() {
    offline.textContent = "暂时无法保存离线内容，请联网刷新重试。";
  }
  navigator.serviceWorker.register("sw.js").then(registration => {
    const worker = registration.installing;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "redundant" && !registration.active) failure();
    });
    return navigator.serviceWorker.ready;
  }).then(() => {
    offline.textContent = "本机的离线图鉴已就绪。";
  }).catch(failure);
})();
