// Home-screen (web) version only: offline install, "add to home screen" guide, status bar colour.
(() => {
  const $ = id => document.getElementById(id);
  const ua = navigator.userAgent;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  // iPadOS reports itself as a Mac, so touch points tell it apart.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER\(inapp/i.test(ua);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (standalone && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // These two lines describe the store app; say what is true here.
  $("soundHint").textContent = "화면이 켜져 있을 때 울립니다. 화면을 끄거나 다른 앱으로 넘어가면 버저가 울리지 않습니다."
    + (ios ? " 소리가 안 나면 무음 모드가 켜져 있는지 확인하세요." : "");
  if (standalone || !document.documentElement.requestFullscreen) $("btnFull").hidden = true;

  // Status bar takes the colour of the current screen.
  const theme = document.querySelector('meta[name="theme-color"]'), app = $("app");
  const paint = () => {
    const c = getComputedStyle(app.hidden ? document.documentElement : app);
    theme.content = (app.hidden ? "" : c.getPropertyValue("--phase").trim()) || "#f7f7f2";
  };
  new MutationObserver(paint).observe(app, {attributes: true, attributeFilter: ["data-phase", "hidden"]});
  paint();

  // ---- install guide ----
  const KEY = "spiral.installLater";
  let later = false;
  try { later = localStorage.getItem(KEY) === "1"; } catch (e) {}
  if (standalone || later) return;

  let promptEvent = null;
  const box = document.createElement("div");
  box.className = "install"; box.id = "install";
  const close = () => { box.remove(); try { localStorage.setItem(KEY, "1"); } catch (e) {} };
  const show = html => {
    box.innerHTML = html + '<div class="row"><button type="button" class="later">닫기</button></div>';
    box.querySelector(".later").onclick = close;
    if (promptEvent) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = "앱 설치";
      b.onclick = async () => { const p = promptEvent; promptEvent = null; p.prompt(); const r = await p.userChoice; if (r.outcome === "accepted") box.remove(); };
      box.querySelector(".row").prepend(b);
    }
    if (!box.isConnected) document.querySelector(".home-head").after(box);
  };
  const title = "<strong>홈 화면에 설치하고 앱처럼 쓰세요</strong>";
  if (inApp) show(title + `<span>지금은 다른 앱 안에서 열려 있어 설치할 수 없습니다. 메뉴에서 <b>${ios ? "Safari로 열기" : "다른 브라우저로 열기"}</b>를 눌러 주세요.</span>`);
  else if (ios) show(title + "<ol><li>Safari의 <b>공유 버튼</b>(네모에서 화살표가 위로 나온 모양)을 누릅니다.</li><li><b>홈 화면에 추가</b>를 누릅니다.</li><li>홈 화면에 생긴 <b>스파이럴 타이머</b> 아이콘으로 엽니다.</li></ol>");
  addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); promptEvent = e;
    show(title + "<span>인터넷이 없어도 바로 실행됩니다.</span>");
  });
  addEventListener("appinstalled", () => box.remove());
})();
