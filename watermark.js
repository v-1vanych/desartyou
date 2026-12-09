/* PHIL & IVANYCH AI — live watermark: a glass Dock shelf with the mark and wordmark standing on it (seamless 6 s loop). No dependencies, works offline.
   Usage: <script src="watermark.js" defer></script>  — the badge appears bottom-right by itself.
   Options (attributes on the script tag):
     data-offset="16"               distance from the screen edges, px
     data-inline                    do not auto-insert; place <phil-watermark> yourself (e.g. in a video frame)
   Desktop: bottom-right. Phones (<= 600 px wide): bottom centre, clear of the system bar.
   A "scroll to top" button sits above it: use bottom: calc(var(--pw-height) + 12px) (its height incl. offset). */
(() => {
  if (customElements.get('phil-watermark')) return;
  const script = document.currentScript;
  const css = `
  :host{--pw-offset:16px;position:fixed;right:var(--pw-offset);bottom:var(--pw-offset);z-index:2147483000;pointer-events:none;
    font-family:"Inter","Segoe UI Variable","Segoe UI",system-ui,-apple-system,sans-serif}
  :host([inline]){position:relative;right:auto;bottom:auto}
  /* phones and narrow screens: bottom centre, a touch smaller, clear of the system bar (safe area) */
  @media (max-width:600px){:host(:not([inline])){right:50%;bottom:calc(var(--pw-offset) + env(safe-area-inset-bottom,0px));transform:translateX(50%) scale(.9);transform-origin:50% 100%}}
  /* a glass shelf like the macOS Dock: the icon tile and the wordmark stand on it, reflected in its glass */
  .dock{position:relative;width:max-content;padding:0 6px 7px;perspective:240px}
  .row{position:relative;z-index:2;display:flex;align-items:flex-end;gap:9px;padding:0 10px 0 6px;height:34px}
  .shelf{position:absolute;left:0;right:0;bottom:0;height:22px;border-radius:9px;overflow:hidden;
    transform-origin:50% 100%;transform:rotateX(52deg);
    background:linear-gradient(180deg,var(--s1),var(--s2));border:1px solid var(--rim);border-bottom-color:transparent;
    box-shadow:0 1px 0 var(--hi) inset,0 10px 22px var(--sh),0 2px 4px var(--sh2);
    -webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%)}
  /* dark glass behind the tile and the wordmark (the Dock's own slab): keeps the right-hand look readable on light pages too */
  .back{position:absolute;left:3px;right:3px;top:1px;bottom:9px;overflow:hidden;border-radius:12px;z-index:0;background:linear-gradient(180deg,rgba(26,33,50,.82),rgba(15,21,34,.88));border:1px solid rgba(255,255,255,.14);box-shadow:0 1px 0 rgba(255,255,255,.14) inset;-webkit-backdrop-filter:blur(14px) saturate(150%);backdrop-filter:blur(14px) saturate(150%)}
  /* (3) liquid glass: soft colour drifting inside the slab; each blob returns to its start at 6 s, so no seam */
  .liq{position:absolute;inset:-40% -10%;filter:blur(10px);opacity:.75;
    background:radial-gradient(40% 70% at 20% 60%,rgba(70,120,255,.55),transparent 70%),
               radial-gradient(35% 60% at 80% 40%,rgba(60,200,255,.35),transparent 70%),
               radial-gradient(30% 55% at 55% 90%,rgba(255,170,110,.22),transparent 70%);
    animation:liq 6s cubic-bezier(.45,0,.55,1) infinite}
  @keyframes liq{0%,100%{transform:translate(0,0) rotate(0)}33%{transform:translate(9%,-6%) rotate(4deg)}66%{transform:translate(-7%,5%) rotate(-3deg)}}
  /* (1) light sweep: a long soft band crosses slab, tile, wordmark and shelf once a loop, lighting the rims as it goes */
  .sweep{position:absolute;left:0;right:0;top:0;bottom:0;z-index:3;pointer-events:none;border-radius:12px;overflow:hidden;mix-blend-mode:screen}
  .band{position:absolute;top:-30%;bottom:-30%;width:45%;left:-60%;
    background:linear-gradient(100deg,transparent 0%,rgba(150,190,255,.10) 35%,rgba(255,255,255,.32) 50%,rgba(150,190,255,.10) 65%,transparent 100%);
    animation:sw 6s cubic-bezier(.45,0,.25,1) infinite}
  @keyframes sw{0%,40%{left:-60%}85%,100%{left:120%}}
  .refl .t{visibility:hidden} /* only the tile is reflected; the letters are not */
  .lip{position:absolute;left:3px;right:3px;bottom:0;height:3px;border-radius:0 0 8px 8px;background:var(--lip);z-index:1}
  .refl{position:absolute;left:6px;right:6px;bottom:7px;z-index:1;transform:scaleY(-.55);transform-origin:50% 100%;opacity:var(--ro);
    -webkit-mask-image:linear-gradient(180deg,transparent 45%,#000 100%);mask-image:linear-gradient(180deg,transparent 45%,#000 100%);pointer-events:none}
  .tile{position:relative;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;flex:none;
    background:linear-gradient(160deg,var(--t1),var(--t2));border:1px solid var(--rim);
    box-shadow:0 1px 0 var(--hi) inset,0 -6px 10px var(--tin) inset,0 4px 8px var(--sh2);animation:bob 1.5s cubic-bezier(.37,0,.63,1) infinite alternate}
  .tile::after{content:"";position:absolute;left:50%;bottom:-5px;width:22px;height:4px;margin-left:-11px;border-radius:50%;background:var(--cs);filter:blur(2px)}
  @keyframes bob{from{transform:translateY(0)}to{transform:translateY(-1.6px)}}
  .t{align-self:center;padding-top:3px;font-size:12px;font-weight:580;letter-spacing:.05em;color:var(--ink);white-space:nowrap;line-height:1;text-shadow:0 1px 0 var(--ts)}
  svg{width:24px;height:15px;flex:none;overflow:visible}
  /* lenses: held still for now (animation off); the shelf carries the motion. Was: 6 s loop. x = apart/together (3 s each way), y = a soft bob (1.5 s each way): both divide 6 s, so no seam */
  .ax{animation:none;--was:ax 3s cubic-bezier(.37,0,.63,1) infinite alternate}
  .bx{animation:none;--was:bx 3s cubic-bezier(.37,0,.63,1) infinite alternate}
  .ay{animation:none;--was:ay 1.5s cubic-bezier(.37,0,.63,1) infinite alternate}
  .by{animation:none;--was:by 1.5s cubic-bezier(.37,0,.63,1) infinite alternate}
  .lens{transform-box:fill-box;transform-origin:center;animation:none;--was:l 3s cubic-bezier(.37,0,.63,1) infinite alternate}
  @keyframes ax{from{transform:translateX(0)}to{transform:translateX(-6px)}}
  @keyframes bx{from{transform:translateX(0)}to{transform:translateX(6px)}}
  @keyframes ay{from{transform:translateY(-1.2px)}to{transform:translateY(1.2px)}}
  @keyframes by{from{transform:translateY(1.2px)}to{transform:translateY(-1.2px)}}
  /* the bright lens is the overlap: as the circles part (centres 14 -> 26) it narrows and shortens with them */
  @keyframes l{from{transform:scale(1,1);opacity:.9}to{transform:scale(.25,.57);opacity:.55}}
  .spec{position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,var(--spec) 50%,transparent 65%);
    transform:translateX(-120%);animation:s 6s cubic-bezier(.4,0,.2,1) infinite}
  @keyframes s{0%,62%{transform:translateX(-120%)}86%,100%{transform:translateX(120%)}}
  @media (prefers-reduced-motion:reduce){.ax,.bx,.ay,.by,.lens,.spec,.tile,.liq,.band{animation:none}}
  .light{--s1:rgba(255,255,255,.62);--s2:rgba(225,233,246,.38);--lip:rgba(255,255,255,.85);--rim:rgba(255,255,255,.8);--hi:rgba(255,255,255,.95);--sh:rgba(20,40,90,.16);--sh2:rgba(20,40,90,.10);--t1:rgba(255,255,255,.92);--t2:rgba(214,226,248,.7);--tin:rgba(120,150,210,.12);--cs:rgba(20,40,90,.22);--ink:#0E1A2B;--ts:rgba(255,255,255,.7);--ro:.22;--spec:rgba(255,255,255,.7);--g1:#fff;--g2:#cfe0ff}
  .dark{--s1:rgba(120,140,180,.45);--s2:rgba(34,44,66,.75);--lip:rgba(255,255,255,.22);--rim:rgba(255,255,255,.20);--hi:rgba(255,255,255,.28);--sh:rgba(0,0,0,.45);--sh2:rgba(0,0,0,.3);--t1:rgba(70,86,120,.75);--t2:rgba(28,36,54,.7);--tin:rgba(0,0,0,.25);--cs:rgba(0,0,0,.55);--ink:#EEF2FA;--ts:rgba(0,0,0,.4);--ro:.3;--spec:rgba(255,255,255,.22);--g1:#e6eeff;--g2:#7f9fe6}`;
  const svg = `<svg viewBox="-33 -18 66 36" aria-hidden="true"><defs>
    <linearGradient id="pw-g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="var(--g1)" stop-opacity=".95"/><stop offset="1" stop-color="var(--g2)" stop-opacity=".6"/></linearGradient>
    <linearGradient id="pw-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5D8BFF"/><stop offset="1" stop-color="#1F4FE0"/></linearGradient></defs>
    <g class="ax"><circle class="ay" cx="-7" cy="0" r="15" fill="url(#pw-g)" stroke="rgba(255,255,255,.8)" stroke-width="1"/></g>
    <g class="bx"><circle class="by" cx="7" cy="0" r="15" fill="url(#pw-b)" fill-opacity=".9"/></g>
    <ellipse class="lens" cx="0" cy="0" rx="8" ry="13" fill="#fff"/></svg>`;
  class PhilWatermark extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: 'open' });
      const theme = this.getAttribute('theme') || 'auto';
      const mq = matchMedia('(prefers-color-scheme: dark)');
      const off = parseInt(this.getAttribute('offset') || '16', 10);
      this.style.setProperty('--pw-offset', off + 'px');
      document.documentElement.style.setProperty('--pw-height', 44 + off + 'px');
      const row = `<div class="tile">${svg}</div><span class="t">PHIL &amp; IVANYCH AI</span>`;
      root.innerHTML = `<style>${css}</style><div class="dock" role="img" aria-label="PHIL & IVANYCH AI"><div class="shelf"><i class="spec"></i></div><div class="back"><i class="liq"></i></div><div class="lip"></div><div class="refl" aria-hidden="true"><div class="row">${row}</div></div><div class="row">${row}</div><div class="sweep"><i class="band"></i></div></div>`;
      const pill = root.querySelector('.dock');
      // one look on every page: the dark glass (chosen by Іванич for light and dark themes alike)
      const apply = () => { pill.className = 'dock dark'; };
      apply();
      if (theme === 'auto') mq.addEventListener('change', apply);
    }
  }
  customElements.define('phil-watermark', PhilWatermark);
  if (script && script.hasAttribute('data-inline')) return;
  const mount = () => {
    if (document.querySelector('phil-watermark:not([inline])')) return;
    const el = document.createElement('phil-watermark');
    if (script?.dataset.theme) el.setAttribute('theme', script.dataset.theme);
    if (script?.dataset.offset) el.setAttribute('offset', script.dataset.offset);
    document.body.appendChild(el);
  };
  document.body ? mount() : addEventListener('DOMContentLoaded', mount);
})();
