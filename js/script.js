// ============================================================
//  Birthday surprise for Krishna 🎂  — interaction logic
// ============================================================

const scenes = Array.from(document.querySelectorAll(".scene"));
let current = 0;

function showScene(index) {
  scenes.forEach((s, i) => s.classList.toggle("active", i === index));
  current = index;
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (scenes[index].dataset.scene === "letter") typeLetter();
}

function nextScene() {
  if (current < scenes.length - 1) showScene(current + 1);
}

// generic "next" buttons
document.querySelectorAll("[data-next]").forEach((btn) => {
  btn.addEventListener("click", () => {
    startMusic();
    nextScene();
  });
});

// ---------- gift box open (start scene) ----------
const giftbox = document.getElementById("giftbox");
const beginBtn = document.getElementById("beginBtn");
if (giftbox) {
  giftbox.addEventListener("click", () => {
    if (giftbox.classList.contains("open")) return;
    giftbox.classList.add("open");
    startMusic();
    playTada();
    burstConfetti(60);
    setTimeout(() => beginBtn.classList.remove("hidden"), 500);
  });
}

// ---------- sparkle trail ----------
(function sparkleTrail() {
  const sparkles = ["✨", "⭐", "💫", "🌟"];
  let last = 0;
  const spawn = (x, y) => {
    const now = Date.now();
    if (now - last < 60) return;
    last = now;
    const s = document.createElement("div");
    s.className = "sparkle";
    s.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
    s.style.left = x + "px";
    s.style.top = y + "px";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  };
  window.addEventListener("pointermove", (e) => spawn(e.clientX, e.clientY));
})();

// ---------- floating background balloons/hearts ----------
(function floaties() {
  const decor = document.querySelector(".bg-decor");
  const emojis = ["🎈", "💛", "💜", "🎂", "🌸", "✨", "🎀", "🧁"];
  for (let i = 0; i < 22; i++) {
    const el = document.createElement("div");
    el.className = "floaty";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 100 + "vw";
    el.style.fontSize = 20 + Math.random() * 26 + "px";
    el.style.animationDuration = 9 + Math.random() * 12 + "s";
    el.style.animationDelay = -Math.random() * 15 + "s";
    decor.appendChild(el);
  }
})();

// ============================================================
//  Music
// ============================================================
const song = document.getElementById("bgSong");
const musicBtn = document.getElementById("musicBtn");
let musicOn = false;

function startMusic() {
  if (musicOn) return;
  song.volume = 0.6;
  song.play().then(() => {
    musicOn = true;
    musicBtn.classList.add("playing");
  }).catch(() => { /* user gesture needed / no file yet */ });
}

musicBtn.addEventListener("click", () => {
  if (song.paused) {
    song.play().then(() => { musicOn = true; musicBtn.classList.add("playing"); }).catch(() => {});
  } else {
    song.pause();
    musicOn = false;
    musicBtn.classList.remove("playing");
  }
});

// ============================================================
//  Sound effects (Web Audio — no files needed)
// ============================================================
let audioCtx = null;
function ac() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function beep(freq, start, dur, type = "triangle", gain = 0.15) {
  const ctx = ac();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(g); g.connect(ctx.destination);
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.start(t); osc.stop(t + dur + 0.02);
}
// little celebratory melody
function playTada() {
  [ [523,0],[659,0.12],[784,0.24],[1046,0.38] ].forEach(([f,s]) => beep(f, s, 0.25, "triangle", 0.2));
}
// whoosh for blowing candles
function playWhoosh() {
  const ctx = ac();
  if (!ctx) return;
  const bufferSize = ctx.sampleRate * 0.5;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const g = ctx.createGain();
  g.gain.value = 0.25;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass"; filter.frequency.value = 900;
  src.connect(filter); filter.connect(g); g.connect(ctx.destination);
  src.start();
}

// ============================================================
//  SCENE 0.5 — "Can I tell you a joke?" banter
// ============================================================
const jokeYes = document.getElementById("jokeYes");
const jokeNo = document.getElementById("jokeNo");
const askTitle = document.getElementById("askTitle");
const askSub = document.getElementById("askSub");
const nagLines = [
  { t: "arreee play na plzzz 🥺", s: "just this onceee..." },
  { t: "onlyy one joke katori 🙏", s: "i promise it's funnyyy 😆" },
  { t: "pleaseee tumda koki 😭", s: "you'll laugh, trust me 👉👈" },
  { t: "okok last time i'm asking mottu 🥹", s: "say yesss na..." },
];
let nagIdx = -1;
let jokeGaveUp = false;
if (jokeYes) {
  jokeYes.addEventListener("click", () => { startMusic(); nextScene(); });

  const dodge = () => {
    if (jokeGaveUp) return;
    startMusic();
    nagIdx++;

    if (nagIdx < nagLines.length) {
      // update the funny nagging words + eager Yes button
      askTitle.textContent = nagLines[nagIdx].t;
      askSub.textContent = nagLines[nagIdx].s;
      jokeYes.textContent = ["Okok yes 😄", "Fineee yes 🥰", "Yes yes tell me 😍", "OKAAY TELL ME 🤣"][Math.min(nagIdx, 3)];
      jokeNo.textContent = ["catch me 😝", "nope nope 🙈", "too slow 😜", "hehe 🏃"][Math.min(nagIdx, 3)];

      // run away to a random spot on screen
      jokeNo.classList.add("fleeing");
      const pad = 20;
      const w = jokeNo.offsetWidth || 120;
      const h = jokeNo.offsetHeight || 48;
      const x = pad + Math.random() * (window.innerWidth - w - pad * 2);
      const y = pad + Math.random() * (window.innerHeight - h - pad * 2);
      jokeNo.style.left = x + "px";
      jokeNo.style.top = y + "px";
    } else {
      // give up — No comes back and turns into a yes too
      jokeGaveUp = true;
      askTitle.textContent = "yaaay okok here it goes 🎉";
      askSub.textContent = "you win 🥹";
      jokeNo.classList.remove("ghost", "fleeing");
      jokeNo.classList.add("primary");
      jokeNo.style.position = "";
      jokeNo.style.left = "";
      jokeNo.style.top = "";
      jokeNo.textContent = "haha fine 😅";
      burstConfetti(20);
    }
  };

  jokeNo.addEventListener("mouseenter", dodge);
  jokeNo.addEventListener("click", (e) => {
    if (jokeGaveUp) { nextScene(); return; }
    e.preventDefault();
    dodge();
  });
  jokeNo.addEventListener("touchstart", (e) => {
    if (jokeGaveUp) { nextScene(); return; }
    e.preventDefault();
    dodge();
  }, { passive: false });
}

// ============================================================
//  SCENE 1 — Knock knock joke
// ============================================================
const knockSteps = [
  { text: "Knock knock...", sub: "🚪✨", btn: "Who's there? 👀" },
  { text: "The world's best scientist 🔬", sub: "hmm 🤔", btn: "Who's that? 🤨" },
  { text: "Nooo, not Newton 🍎 ... not Einstein 🧠 ...", sub: "it's...", btn: "Who?! 😆" },
  { text: "It's KRISHNA! 🎉👩‍🔬", sub: "the one and only genius 💛", btn: "Hahaha next 😂" },
];
let knockIdx = 0;
const knockText = document.getElementById("knockText");
const knockSub = document.getElementById("knockSub");
const knockStep = document.getElementById("knockStep");

knockStep.addEventListener("click", () => {
  startMusic();
  knockIdx++;
  if (knockIdx < knockSteps.length) {
    const s = knockSteps[knockIdx];
    knockText.textContent = s.text;
    knockSub.textContent = s.sub;
    knockStep.textContent = s.btn;
    knockText.classList.remove("reveal", "show");
    void knockText.offsetWidth;
    knockText.classList.add("reveal", "show");
    if (knockIdx === knockSteps.length - 1) burstConfetti(40);
  } else {
    nextScene();
  }
});

// ============================================================
//  SCENE 2 — Hottest girl quiz
// ============================================================
const hottestReveal = document.getElementById("hottestReveal");
const teases = {
  me: "You?? 😏 nice try... but noooo 🙅",
  you: "Aww confident 😎 but nope 🙅",
  celeb: "A celebrity? 🌟 pfff not even close 🙅",
};
let hotTries = 0;
document.querySelectorAll("[data-hot]").forEach((btn) => {
  btn.addEventListener("click", () => {
    startMusic();
    hotTries++;
    const key = btn.getAttribute("data-hot");
    if (hotTries < 2) {
      showReveal(hottestReveal, teases[key] + "  (guess again 👀)");
    } else {
      showReveal(hottestReveal, "It's KRISHNA, obviously! 😍🔥 the hottest girl in the whole world... my katori 🌍💖");
      burstConfetti(50);
      addContinue(hottestReveal, "Awww 😘 next");
    }
  });
});

// ============================================================
//  SCENE 3 — Bravery + inner child joke
// ============================================================
const braveReveal = document.getElementById("braveReveal");
const braveStep = document.getElementById("braveStep");
const braveSteps = [
  "She can fight lions 🦁, dragons 🐉, even Mondays 📅...",
  "Truly the bravest warrior alive ⚔️...",
  "meanwhile her inner child: \"aru yrrr ajaaa 🥺👉👈\" ... 😂😂😂",
];
let braveIdx = -1;
braveStep.addEventListener("click", () => {
  startMusic();
  braveIdx++;
  if (braveIdx < braveSteps.length) {
    showReveal(braveReveal, braveSteps[braveIdx]);
    if (braveIdx === braveSteps.length - 1) {
      braveStep.textContent = "Hahaha okay okay 😹";
      burstConfetti(30);
    }
  } else {
    nextScene();
  }
});

// ============================================================
//  SCENE 4 & 5 — Yes / No with runaway "No" button
// ============================================================
const noLines = [
  "No 🙄", "Nope try again 😜", "Are you sure? 🥺", "Really? 😢",
  "Pleaseee 🙏", "Pretty please 🍬", "Don't be like that 😭", "Okay last chance 👉👈",
];

document.querySelectorAll(".btn.runaway").forEach((noBtn) => {
  let escapes = 0;

  const flee = () => {
    escapes++;
    // change text to be funnier each time
    noBtn.textContent = noLines[Math.min(escapes, noLines.length - 1)];

    if (escapes >= noLines.length) {
      // give up: turn "No" into a "Yes" too 😄
      noBtn.classList.remove("fleeing", "ghost");
      noBtn.classList.add("primary");
      noBtn.style.position = "";
      noBtn.style.left = "";
      noBtn.style.top = "";
      noBtn.textContent = "Ok fine... YES! 🥳";
      noBtn.setAttribute("data-answer", "yes");
      noBtn.setAttribute("data-target", noBtn.closest(".scene").dataset.scene);
      return;
    }

    // jump to a random spot on screen
    noBtn.classList.add("fleeing");
    const pad = 20;
    const w = noBtn.offsetWidth || 120;
    const h = noBtn.offsetHeight || 48;
    const x = pad + Math.random() * (window.innerWidth - w - pad * 2);
    const y = pad + Math.random() * (window.innerHeight - h - pad * 2);
    noBtn.style.left = x + "px";
    noBtn.style.top = y + "px";
  };

  noBtn.addEventListener("mouseenter", flee);
  noBtn.addEventListener("click", (e) => {
    // if it's already converted to yes, let the yes handler run
    if (noBtn.getAttribute("data-answer") === "yes") return;
    e.preventDefault();
    flee();
  });
  // touch devices: tapping also makes it flee (until it becomes yes)
  noBtn.addEventListener("touchstart", (e) => {
    if (noBtn.getAttribute("data-answer") === "yes") return;
    e.preventDefault();
    flee();
  }, { passive: false });
});

// YES handlers (also used once "No" converts to yes)
document.querySelectorAll('[data-answer="yes"]').forEach((btn) => {
  btn.addEventListener("click", () => {
    startMusic();
    const target = btn.getAttribute("data-target");
    if (target === "candles") doBlowCandles();
    else if (target === "cutcake") doCutCake();
  });
});

// blow candles
function doBlowCandles() {
  const reveal = document.getElementById("candleReveal");
  playWhoosh();
  document.querySelectorAll("#cake [data-flame]").forEach((f, i) => {
    setTimeout(() => f.classList.add("out"), i * 300);
  });
  burstConfetti(70);
  showReveal(reveal, "Whoooosh! 💨 Candles out, wish made! 🌟 (i hope it was about me, mottu 😏)");
  addContinue(reveal, "Yay 🎂 next");
}

// cut cake
function doCutCake() {
  const reveal = document.getElementById("cutReveal");
  document.getElementById("cake2").classList.add("cutting");
  burstConfetti(70);
  showReveal(reveal, "Sliced it like a boss 👩‍🍳🍰 first piece is all yours, katori!");
  addContinue(reveal, "Nom nom 😋 next");
}

// ============================================================
//  SCENE 7 — Finale
// ============================================================
document.getElementById("celebrateBtn").addEventListener("click", () => {
  burstConfetti(120);
});

// ============================================================
//  Helpers
// ============================================================
function showReveal(el, text) {
  el.textContent = text;
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
}

function addContinue(afterEl, label) {
  // avoid adding twice
  if (afterEl.parentNode.querySelector(".auto-continue")) return;
  const btn = document.createElement("button");
  btn.className = "btn primary auto-continue";
  btn.style.marginTop = "18px";
  btn.textContent = label;
  btn.addEventListener("click", nextScene);
  afterEl.after(btn);
}

// ---------- letter typing effect ----------
const letterMessage =
  "Dear Krishna,\n" +
  "(my mottu, katori, tumda koki 🥰)\n\n" +
  "Happy Birthday to the smartest, silliest, bravest girl I know 💛 " +
  "Thank you for every laugh, every 'aru yrrr ajaaa', and for just being you. " +
  "May this year be full of science wins, cake, and zero Mondays 😄\n\n" +
  "Wishing you all the happiness in the world, my mottu. 🎂✨";
let letterDone = false;
function typeLetter() {
  if (letterDone) return;
  letterDone = true;
  const el = document.getElementById("letterText");
  const caret = document.getElementById("letterCaret");
  const nextBtn = document.getElementById("letterNext");
  let i = 0;
  (function tick() {
    if (i <= letterMessage.length) {
      el.textContent = letterMessage.slice(0, i);
      i++;
      setTimeout(tick, letterMessage[i - 1] === "\n" ? 120 : 32);
    } else {
      caret.classList.add("hidden");
      nextBtn.classList.remove("hidden");
      burstConfetti(30);
    }
  })();
}

function burstConfetti(count) {
  if (count >= 60) playTada();
  const colors = ["#ff6fae", "#a06bff", "#ffd24c", "#7ef0d0", "#ff8a3d", "#6fd0ff"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    if (Math.random() > 0.5) piece.style.borderRadius = "50%";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4600);
  }
}

// start on first scene
showScene(0);
