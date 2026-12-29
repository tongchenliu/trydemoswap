// The only file that touches the browser. A Douyin or WeChat version needs the same functions, see NOTES.md.
export function platform() {
  const canvas = document.getElementById("c"); let store = null; try { store = window.localStorage; } catch (e) { } // blocked in some embedded pages: then it plays without saving
  const size = () => { const w = innerWidth || 390, h = innerHeight || 800, d = Math.min(devicePixelRatio || 1, 2), cw = Math.round(w * d), ch = Math.round(h * d); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } return { w, h, d, safe: { top: 0, bottom: 0 } }; };
  const P = {
    canvas, size, lang: /^zh/i.test(navigator.language || "") ? "zh" : "en",
    offscreen(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; },
    onResize(f) { addEventListener("resize", f); },
    // f.down/move/up({ id, x, y }) in screen points; f.key(code, isDown)
    onInput(f) {
      const p = (e) => ({ id: e.pointerId, x: e.clientX, y: e.clientY, hover: e.pointerType === "mouse" && !e.buttons });
      canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); canvas.focus(); try { canvas.setPointerCapture(e.pointerId); } catch (x) { } f.down(p(e)); });
      canvas.addEventListener("pointermove", (e) => f.move(p(e))); canvas.addEventListener("pointerup", (e) => f.up(p(e))); canvas.addEventListener("pointercancel", (e) => f.up(Object.assign(p(e), { lost: true })));
      addEventListener("keydown", (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space|Enter)/.test(e.code)) e.preventDefault(); if (!e.repeat) f.key(e.code, true); }); addEventListener("keyup", (e) => f.key(e.code, false));
    },
    onHide(f) { addEventListener("blur", f); addEventListener("pagehide", f); document.addEventListener("visibilitychange", () => { if (document.hidden) f(); }); },
    onShow(f) { addEventListener("focus", f); document.addEventListener("visibilitychange", () => { if (!document.hidden) f(); }); },
    load(k) { try { return store.getItem(k); } catch (e) { return null; } },
    save(k, v) { try { store.setItem(k, v); return true; } catch (e) { return false; } },
    audio() { try { return new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } },
    // one piece of music as bytes; not from a local file
    music: (n) => (location.protocol === "file:" ? Promise.reject(new Error("local")) : fetch("music/" + n + ".mp3").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("music"))))),
    vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { } },
    share: null, // a mini game puts a function here; the game then shows a button for it
    frame(f) { requestAnimationFrame(f); },
    now: () => Date.now(),
  };
  return P;
}
