(() => {
  "use strict";
  const loader = document.getElementById("loadingScreen");
  const game = document.getElementById("game");
  const reveal = document.getElementById("reveal");
  const button = document.getElementById("spinButton");
  const copy = document.getElementById("gameCopy");
  const count = document.getElementById("attemptCount");
  const reels = [1,2,3].map(n => document.getElementById("reel"+n));
  const MAX_ATTEMPTS = 30;
  let attempts = 0;
  let busy = false;
  let unlocked = false;

  // Deja que el loader original complete su entrada y salida antes de mostrar el juego.
  const start = () => {
    if (!loader) return;
    const waitForLoader = () => {
      if (!document.body.contains(loader)) {
        loader.remove();
        return;
      }
      window.setTimeout(waitForLoader, 120);
    };
    window.setTimeout(waitForLoader, 2150);
  };
  start();

  const randomDigit = () => Math.floor(Math.random() * 10);
  const pause = ms => new Promise(resolve => window.setTimeout(resolve, ms));

  async function spin() {
    if (busy || unlocked) return;
    busy = true;
    button.disabled = true;
    attempts += 1;
    count.textContent = String(attempts).padStart(2, "0");
    copy.textContent = attempts === MAX_ATTEMPTS
      ? "THE HOUSE ALWAYS OPENS. FINAL SPIN."
      : "LA SUERTE ESTÁ EN MOVIMIENTO…";

    const winningSpin = attempts >= MAX_ATTEMPTS || Math.random() < 0.012;
    const result = winningSpin ? [2,2,2] : [randomDigit(),randomDigit(),randomDigit()];
    // Evita un premio accidental antes del último intento si no ha salido ganador.
    if (!winningSpin && result.every(n => n === 2)) result[2] = 7;

    reels.forEach(el => el.classList.add("spinning"));
    const durations = [1050, 1570, 2090];
    const intervals = reels.map((el, i) => window.setInterval(() => {
      el.textContent = String(randomDigit());
    }, 75 + i * 12));

    for (let i = 0; i < reels.length; i++) {
      await pause(durations[i]);
      window.clearInterval(intervals[i]);
      reels[i].textContent = String(result[i]);
      reels[i].classList.remove("spinning");
      if (i < 2) await pause(180);
    }

    if (winningSpin) {
      unlocked = true;
      copy.textContent = "222 — ACCESS GRANTED.";
      button.querySelector("span").textContent = "DESBLOQUEADO";
      await pause(850);
      game.classList.add("is-leaving");
      await pause(650);
      game.hidden = true;
      reveal.classList.add("is-visible");
      reveal.setAttribute("aria-hidden", "false");
      window.scrollTo({top:0,behavior:"smooth"});
    } else {
      copy.textContent = attempts >= 27
        ? "ESTÁ MUY CERCA. NO TE QUEDES FUERA."
        : "NO ERA ESA. VUELVE A INTENTARLO.";
      button.disabled = false;
    }
    busy = false;
  }

  button.addEventListener("click", spin);
})();
