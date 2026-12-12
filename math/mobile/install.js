(() => {
  const dialog = document.querySelector("#get-mak");
  const buttons = [...dialog.querySelectorAll("[data-os]")];
  const offline = dialog.querySelector("#offline-status");
  const response = dialog.querySelector("#install-response");
  const apk = dialog.querySelector("#apk-download");
  const nativeAndroid = location.hostname === "appassets.androidplatform.net";
  const desktopApp = location.hostname === "math-atlas.invalid";
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const platform = apple ? "ios" : /Android/i.test(navigator.userAgent) ? "android" : "windows";
  if (nativeAndroid) {
    document.querySelector("#download").hidden = true;
    document.querySelector(".install-footer").hidden = true;
  } else if (platform === "android" && !desktopApp) {
    // A real link also works when the browser has no PWA installation support.
    for (const a of document.querySelectorAll("#download,.install-footer")) {
      a.href = apk.href;
      a.download = "mak.apk";
      a.title = "下载 Android 安装包";
      a.setAttribute("aria-label", a.title);
    }
    document.querySelector(".install-footer").textContent = "下载 mak.apk ↓";
    document.querySelector("#download span").textContent = "下载 APK";
  }
  function select(os) {
    for (const button of buttons) {
      const active = button.dataset.os === os;
      button.setAttribute("aria-pressed", active);
      document.getElementById(button.getAttribute("aria-controls")).hidden = !active;
    }
    const site = dialog.querySelector(".install-link a");
    site.href = os === "android" ? apk.href : "https://zihengma27.github.io/#" + os;
    site.textContent = os === "android" ? "mak.apk" : "zihengma27.github.io";
    response.textContent = "";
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

  if (nativeAndroid) {
    offline.textContent = "Android 版已内置图鉴内容。";
    return;
  }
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
