// Keyboard + mouse input for Gobble Dash. One job: turn raw events into a
// small, stable input state the player update reads every frame.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys, left: false, right: false, jumpQueued: false, hide: false,
    sprint: false, dashQueued: false, clickX: 0, clickY: 0, clicked: false,
    anyKey: false,
  };
  function keyName(e) { return e.key.length === 1 ? e.key.toLowerCase() : e.key; }
  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    if (!e.repeat && (k === ' ' || k === 'w' || k === 'ArrowUp')) input.jumpQueued = true;
    keys.add(k); input.anyKey = true;
    input.left = keys.has('a') || keys.has('ArrowLeft');
    input.right = keys.has('d') || keys.has('ArrowRight');
    input.hide = keys.has('s') || keys.has('ArrowDown');
    input.sprint = keys.has('Shift');
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(keyName(e));
    input.left = keys.has('a') || keys.has('ArrowLeft');
    input.right = keys.has('d') || keys.has('ArrowRight');
    input.hide = keys.has('s') || keys.has('ArrowDown');
    input.sprint = keys.has('Shift');
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    input.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    input.clicked = true; input.dashQueued = true; input.anyKey = true;
  });
  input.consumeJump = () => { const v = input.jumpQueued; input.jumpQueued = false; return v; };
  input.consumeDash = () => { const v = input.dashQueued; input.dashQueued = false; return v; };
  input.consumeClick = () => {
    const v = input.clicked; input.clicked = false;
    return v ? { x: input.clickX, y: input.clickY } : null;
  };
  return input;
}
