(() => {
  "use strict";

  const game = document.getElementById("game");
  const reveal = document.getElementById("reveal");
  const button = document.getElementById("spinButton");
  const windows = Array.from(document.querySelectorAll(".reel-window"));
  const strips = [1, 2, 3].map(n => document.getElementById("reel" + n));
  const locked = [false, false, false];
  const MAX_SPINS = 30;

  let spins = 0;
  let busy = false;
  let unlocked = false;

  const pause = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const randomDigit = () => Math.floor(Math.random() * 10);

  function showDigit(index, value) {
    const number = strips[index] && strips[index].querySelector(".reel-number");
    if (number) number.textContent = String(value);
  }

  async function spin() {
    if (busy || unlocked || !button) return;
    busy = true;
    button.disabled = true;
    spins += 1;

    const active = locked
      .map((isLocked, index) => isLocked ? -1 : index)
      .filter(index => index !== -1);
    const forceWin = spins >= MAX_SPINS;
    const intervals = new Map();

    active.forEach(index => {
      windows[index].classList.add("is-spinning");
      intervals.set(index, window.setInterval(() => {
        showDigit(index, randomDigit());
      }, 65));
    });

    // Roll each unclaimed column independently; any 2 is held permanently.
    const results = active.map(index => forceWin ? 2 : randomDigit());

    for (let position = 0; position < active.length; position += 1) {
      const index = active[position];
      await pause(900 + position * 260);

      window.clearInterval(intervals.get(index));
      windows[index].classList.remove("is-spinning");
      showDigit(index, results[position]);

      if (results[position] === 2) {
        locked[index] = true;
        windows[index].classList.add("is-locked");
      }
      if (position < active.length - 1) await pause(140);
    }

    if (locked.every(Boolean)) {
      unlocked = true;
      await pause(500);
      game.classList.add("is-leaving");
      await pause(560);
      game.hidden = true;
      reveal.classList.add("is-visible");
      reveal.setAttribute("aria-hidden", "false");
      const video = reveal.querySelector("video");
      if (video) video.load();
    } else {
      button.disabled = false;
    }

    busy = false;
  }

  // Pointer events are used on touchscreens; click remains as keyboard/accessibility fallback.
  let lastPointerSpin = 0;
  button.addEventListener("pointerup", event => {
    if (event.pointerType === "touch" || event.pointerType === "pen") {
      event.preventDefault();
      lastPointerSpin = Date.now();
      spin();
    }
  });

  button.addEventListener("click", event => {
    if (Date.now() - lastPointerSpin < 700) {
      event.preventDefault();
      return;
    }
    spin();
  });
})();
