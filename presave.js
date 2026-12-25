(() => {
  "use strict";
  const loader = document.getElementById("loadingScreen");
  const game = document.getElementById("game");
  const reveal = document.getElementById("reveal");
  const button = document.getElementById("spinButton");
  const copy = document.getElementById("gameCopy");
  const windows = [...document.querySelectorAll(".reel-window")];
  const strips = [1,2,3].map(n => document.getElementById("reel"+n));
  const MAX_SPINS = 30;
  const locked = [false,false,false];
  let spins = 0;
  let busy = false;
  let unlocked = false;

  // Mantiene la pantalla de carga original y espera su fade-out.
  if (loader) {
    const waitForLoader = () => {
      if (!document.body.contains(loader)) return;
      window.setTimeout(waitForLoader, 120);
    };
    window.setTimeout(waitForLoader, 2200);
  }

  const pause = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const digit = () => Math.floor(Math.random() * 10);

  function setDigit(index, value) {
    strips[index].innerHTML = '<span class="reel-number">' + value + '</span>';
  }

  async function spin() {
    if (busy || unlocked) return;
    busy = true;
    button.disabled = true;
    spins += 1;
    const active = locked.map((value,index) => value ? -1 : index).filter(index => index !== -1);
    const finalSpin = spins >= MAX_SPINS;

    // Cada rodillo conserva su propio estado. Los que ya muestran 2 no vuelven a girar.
    const timers = active.map(index => {
      windows[index].classList.add("is-spinning");
      return window.setInterval(() => setDigit(index, digit()), 68 + index * 9);
    });

    const results = [2,2,2];
    active.forEach(index => {
      // Cada columna tiene su propia tirada; el último giro fuerza los 2 que falten.
      results[index] = finalSpin ? 2 : digit();
    });

    // Detención escalonada para dar peso a cada rodillo.
    for (let i = 0; i < active.length; i++) {
      const index = active[i];
      await pause(900 + i * 360);
      window.clearInterval(timers[i]);
      windows[index].classList.remove("is-spinning");
      setDigit(index, results[index]);
      if (results[index] === 2) {
        locked[index] = true;
        windows[index].classList.add("is-locked");
      }
      if (i < active.length - 1) await pause(150);
    }

    if (locked.every(Boolean)) {
      unlocked = true;
      copy.textContent = "";
      await pause(650);
      game.classList.add("is-leaving");
      await pause(560);
      game.hidden = true;
      reveal.classList.add("is-visible");
      reveal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-unlocked");
      const video = reveal.querySelector("video");
      if (video) video.load();
    } else {
      const remaining = locked.filter(value => !value).length;
      copy.textContent = remaining === 1 ? "ONE MORE." : remaining + " LEFT.";
      button.disabled = false;
    }
    busy = false;
  }

  button.addEventListener("click", spin);
})();
