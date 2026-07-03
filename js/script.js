// ============================================================
//  Birthday surprise for Krishna 🎂  — interaction logic
// ============================================================

const scenes = Array.from(document.querySelectorAll(".scene"));
let current = 0;

function showScene(index) {
  scenes.forEach((s, i) => s.classList.toggle("active", i === index));
  current = index;
  window.scrollTo({ top: 0, behavior: "smooth" });
  // replay the card entrance animation so every scene feels alive
  const card = scenes[index].querySelector(".card");
  if (card) { card.style.animation = "none"; void card.offsetWidth; card.style.animation = ""; }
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
  const emojis = ["🎂", "🧁", "🎈", "🌸", "🌼", "🪷", "🎂", "💗", "✨", "🎀", "🎂", "🌺"];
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
// ---------- reusable playful Yes/No game ----------
// Logic: the MESSAGE does the pleading (that's the site talking). The buttons
// are always in HER voice. Each time she taps "No", she softens a little
// ("hmm... → acha fine → chalo, yes") until she happily agrees. She literally
// can't stay on "no" — it keeps talking her into a yes.
function playfulYesNo(yesBtn, noBtn, { herSteps, onYes, onPlea, giveIn }) {
  let i = 0;
  let done = false;

  const finish = () => { if (done) return; done = true; startMusic(); onYes(); };
  yesBtn.addEventListener("click", finish);

  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    startMusic();

    if (noBtn.dataset.yes === "1") { finish(); return; }

    if (i < herSteps.length) {
      noBtn.textContent = herSteps[i]; // her wavering reply
      if (onPlea) onPlea(i);           // the site keeps pleading in the message
      i++;
      // gentle, contained nudge — the Yes leans in, the No softens
      yesBtn.style.transform = `scale(${Math.min(1 + i * 0.1, 1.22)})`;
      noBtn.style.transform = `scale(${Math.max(1 - i * 0.1, 0.82)})`;
      yesBtn.classList.add("throb");
    } else {
      // she gives in — only the bottom "No" blooms; calm the top Yes down
      yesBtn.classList.remove("throb");
      yesBtn.style.transform = "";
      noBtn.dataset.yes = "1";
      noBtn.classList.remove("ghost");
      noBtn.classList.add("primary");
      noBtn.style.transform = "";
      noBtn.textContent = giveIn || "chalo, yes! 😄";
      bloom(noBtn);
    }
  });
}

// a little "bloom" pop + flower burst when she comes around to yes
function bloom(el) {
  el.classList.remove("bloom");
  void el.offsetWidth;
  el.classList.add("bloom");
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const flowers = ["🌸", "🌼", "🌺", "🪷", "💖", "✨"];
  for (let n = 0; n < 12; n++) {
    const f = document.createElement("div");
    f.className = "petal-burst";
    f.textContent = flowers[Math.floor(Math.random() * flowers.length)];
    f.style.left = cx + "px";
    f.style.top = cy + "px";
    const ang = (Math.PI * 2 * n) / 12 + Math.random() * 0.5;
    const dist = 60 + Math.random() * 70;
    f.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    f.style.setProperty("--dy", Math.sin(ang) * dist + "px");
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 900);
  }
}

if (jokeYes) {
  playfulYesNo(jokeYes, jokeNo, {
    herSteps: ["acha 🙄"],
    onYes: nextScene,
    onPlea: () => { askSub.textContent = "please na, ek baar 🥺"; },
    giveIn: "chalo, sunao 😄",
  });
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
  celeb: "A celebrity? 🌟 nope 🙅",
  model: "A supermodel? 💃 not quite 🙅",
  miss: "Miss Universe? 👑 close, but no 🙅",
};
let hotTries = 0;
document.querySelectorAll("[data-hot]").forEach((btn) => {
  btn.addEventListener("click", () => {
    startMusic();
    hotTries++;
    const key = btn.getAttribute("data-hot");
    if (hotTries < 2) {
      showReveal(hottestReveal, teases[key] + "  (keep guessing 👀)");
    } else {
      showReveal(hottestReveal, "Nope... it's YOU, Krishna 😍🔥 the hottest girl in the world 💖");
      burstConfetti(50);
      addContinue(hottestReveal, "aww, next 😘");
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
  "meanwhile her inner child: \"aruu ajaa yrrrr😂\"",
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
//  SCENE 4 & 5 — Blow candles / Cut cake  (grow-Yes, shrink-No game)
// ============================================================
const yesNoConfig = {
  candles: {
    herSteps: ["naa 🙄"],
    sitePleas: ["arre please na, ek baar 🥺"],
    giveIn: "chalo, yes! 🥳",
    onYes: doBlowCandles,
  },
  cutcake: {
    herSteps: ["naa 🙄"],
    sitePleas: ["please na, bas ek slice 🥺"],
    giveIn: "chalo, yes! 🍰",
    onYes: doCutCake,
  },
};
Object.keys(yesNoConfig).forEach((sceneName) => {
  const scene = document.querySelector(`[data-scene="${sceneName}"]`);
  if (!scene) return;
  const yesBtn = scene.querySelector('[data-answer="yes"]');
  const noBtn = scene.querySelector('[data-answer="no"]');
  const sub = scene.querySelector(".subtitle");
  const cfg = yesNoConfig[sceneName];
  playfulYesNo(yesBtn, noBtn, {
    herSteps: cfg.herSteps,
    onYes: cfg.onYes,
    giveIn: cfg.giveIn,
    onPlea: (i) => { if (sub) sub.textContent = cfg.sitePleas[Math.min(i, cfg.sitePleas.length - 1)]; },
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
  showReveal(reveal, "Whoooosh! 💨 Candles out, wish made! 🌟 it'll definitely come true 💫");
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
//  SCENE 8 — Rate the surprise (every rating gets a comeback 😏)
// ============================================================
const ratingReveal = document.getElementById("ratingReveal");
const ratingMsgs = {
  1: "1 star?! after all this effort?? 😤 i'm calling the zoo to take you back 🦁",
  2: "2 stars? my heart 💔 rude... but okay 😪",
  3: "3 stars?? mid?? chalo at least you're honest 😑",
  4: "4 stars! sooo close... give the 5th one na, kanjoos 😝",
  5: "5 stars! correct answer 😎 (you still smell like the zoo though 🐒💖)",
};
document.querySelectorAll("#stars .star").forEach((star) => {
  star.addEventListener("click", () => {
    startMusic();
    const n = Number(star.dataset.star);
    document.querySelectorAll("#stars .star").forEach((s) => {
      s.classList.remove("lit");
      if (Number(s.dataset.star) <= n) {
        setTimeout(() => s.classList.add("lit"), Number(s.dataset.star) * 60);
      }
    });
    showReveal(ratingReveal, ratingMsgs[n]);
    if (n === 5) burstConfetti(70);
  });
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
  btn.className = "btn primary auto-continue blink";
  btn.style.marginTop = "18px";
  btn.textContent = label;
  btn.addEventListener("click", nextScene);
  afterEl.after(btn);
}

// ---------- letter typing effect ----------
const letterMessage =
  "Dear Krishna,\n\n" +
  "Happy Birthday to the smartest, silliest, bravest girl I know 💛 " +
  "Thank you for every laugh, every 'aru yrrr ajaaa', and for just being you. " +
  "May this year be full of science wins, cake, and endless smiles 😄\n\n" +
  "Wishing you all the happiness in the world, my mottu. 🎂❤️";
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
