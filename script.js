const timeEl = document.getElementById("time");
const ringEl = document.getElementById("ring");
const modeLabelEl = document.getElementById("mode-label");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const sessionCountEl = document.getElementById("session-count");
const modeBtns = document.querySelectorAll(".mode-btn");

const MODES = {
  focus: { label: "Enfoque", minutes: 25, color: "--focus" },
  short: { label: "Descanso corto", minutes: 5, color: "--short" },
  long: { label: "Descanso largo", minutes: 15, color: "--long" },
};

let currentMode = "focus";
let totalSeconds = MODES[currentMode].minutes * 60;
let secondsLeft = totalSeconds;
let timerId = null;
let running = false;

const today = new Date().toDateString();
let sessionCount = 0;
const stored = JSON.parse(localStorage.getItem("pomodoro-sessions") || "{}");
if (stored.date === today) sessionCount = stored.count;
sessionCountEl.textContent = sessionCount;

function saveSessions() {
  localStorage.setItem("pomodoro-sessions", JSON.stringify({ date: today, count: sessionCount }));
}

function formatTime(s) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

function updateDisplay() {
  timeEl.textContent = formatTime(secondsLeft);
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;
  ringEl.style.setProperty("--progress", progress.toFixed(2));
  document.title = `${formatTime(secondsLeft)} — ${MODES[currentMode].label}`;
}

function setMode(mode) {
  currentMode = mode;
  totalSeconds = MODES[mode].minutes * 60;
  secondsLeft = totalSeconds;
  modeLabelEl.textContent = MODES[mode].label;
  document.documentElement.style.setProperty("--accent", `var(${MODES[mode].color})`);
  modeBtns.forEach(btn => btn.classList.toggle("active", btn.dataset.mode === mode));
  pause();
  updateDisplay();
}

function playChime() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    const startTime = ctx.currentTime + i * 0.18;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.3, startTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.5);
    osc.start(startTime);
    osc.stop(startTime + 0.5);
  });
}

function tick() {
  secondsLeft--;
  updateDisplay();
  if (secondsLeft <= 0) {
    pause();
    playChime();
    if (currentMode === "focus") {
      sessionCount++;
      sessionCountEl.textContent = sessionCount;
      saveSessions();
      setMode(sessionCount % 4 === 0 ? "long" : "short");
    } else {
      setMode("focus");
    }
  }
}

function start() {
  if (running) return;
  running = true;
  startBtn.textContent = "Pausar";
  timerId = setInterval(tick, 1000);
}

function pause() {
  running = false;
  startBtn.textContent = "Iniciar";
  clearInterval(timerId);
}

function reset() {
  pause();
  secondsLeft = totalSeconds;
  updateDisplay();
}

startBtn.addEventListener("click", () => (running ? pause() : start()));
resetBtn.addEventListener("click", reset);
modeBtns.forEach(btn => btn.addEventListener("click", () => setMode(btn.dataset.mode)));

updateDisplay();
