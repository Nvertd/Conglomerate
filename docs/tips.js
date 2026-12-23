// Short labels on hover, in the game's own colors and almost at once. The browser's own take about a second.
// Anything with a title gets one, so the rest of the page only sets titles. Nothing here is about one game.
const WAIT_MS = 80;   // so that a mouse passing over a row of buttons doesn't flash them all
const WARM_MS = 300;  // going from one to the next shows the next without a wait

let on = null, timer = 0, gone = -Infinity; // on: { e, text }, the element under the mouse and its label
const box = document.createElement('div');
box.className = 'hovertip';
box.popover = 'manual'; // above everything, open windows too
box.ariaHidden = 'true'; // screen readers have the element's own label

// While the mouse is on an element its title is put aside, or the browser would show a second label.
const watch = new MutationObserver(() => {
  if (on && !on.e.isConnected) return leave();
  if (!on?.e.title) return;
  on.text = on.e.title;
  on.e.removeAttribute('title');
  if (box.matches(':popover-open')) show();
});
function show() {
  if (!on?.e.isConnected || on.text === on.e.innerText?.trim()) return; // it already says so
  box.textContent = on.text;
  if (!box.isConnected) document.body.append(box);
  if (!box.matches(':popover-open')) box.showPopover();
  const r = on.e.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = box, below = r.bottom + 6;
  box.style.left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 8)) + 'px';
  box.style.top = (below + h > innerHeight - 8 ? Math.max(8, r.top - h - 6) : below) + 'px';
}
function hide() {
  clearTimeout(timer);
  if (box.isConnected && box.matches(':popover-open')) { box.hidePopover(); gone = performance.now(); }
}
function leave() {
  hide();
  watch.disconnect();
  if (on && !on.e.title) on.e.title = on.text;
  on = null;
}
function enter(e) {
  if (on?.e === e) return;
  if (on) leave();
  if (!e) return;
  on = { e, text: e.title };
  e.removeAttribute('title');
  watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] });
  timer = setTimeout(show, performance.now() - gone < WARM_MS ? 0 : WAIT_MS);
}
if (box.showPopover) { // older browsers keep their own
  document.addEventListener('pointerover', ev => {
    if (ev.pointerType !== 'mouse') return;
    enter(on?.e.contains(ev.target) && !ev.target.closest('[title]:not([title=""])') ? on.e : ev.target.closest('[title]:not([title=""])'));
  });
  document.documentElement.addEventListener('pointerleave', leave);
  for (const t of ['pointerdown', 'keydown', 'wheel']) document.addEventListener(t, hide, { capture: true, passive: true });
}
