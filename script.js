const display = document.getElementById("display");
const minutesInput = document.getElementById("minutesInput");
const secondsInput = document.getElementById("secondsInput");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const presetButtons = document.querySelectorAll(".presets button");

let totalSeconds = 60;
let remainingSeconds = totalSeconds;
let intervalId = null;

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

function updateDisplay() {
  display.textContent = formatTime(remainingSeconds);
  display.classList.toggle("warning", remainingSeconds > 0 && remainingSeconds <= 10);
}

function readInputsAsSeconds() {
  const minutes = Math.max(0, parseInt(minutesInput.value, 10) || 0);
  const seconds = Math.max(0, Math.min(59, parseInt(secondsInput.value, 10) || 0));
  return minutes * 60 + seconds;
}

function setTime(seconds) {
  stopTimer();
  totalSeconds = seconds;
  remainingSeconds = seconds;
  minutesInput.value = Math.floor(seconds / 60);
  secondsInput.value = seconds % 60;
  display.classList.remove("finished");
  updateDisplay();
}

function playAlarm() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const beeps = 3;
    for (let i = 0; i < beeps; i++) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      const startTime = ctx.currentTime + i * 0.4;
      gain.gain.setValueAtTime(0.3, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.3);
    }
  } catch (e) {
    // Web Audio unavailable; silently skip the sound.
  }
}

function tick() {
  remainingSeconds--;
  updateDisplay();
  if (remainingSeconds <= 0) {
    stopTimer();
    display.classList.add("finished");
    playAlarm();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
  }
}

function startTimer() {
  if (intervalId) return;
  if (remainingSeconds <= 0) {
    remainingSeconds = readInputsAsSeconds() || totalSeconds;
    totalSeconds = remainingSeconds;
  }
  display.classList.remove("finished");
  intervalId = setInterval(tick, 1000);
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  minutesInput.disabled = true;
  secondsInput.disabled = true;
}

function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  minutesInput.disabled = false;
  secondsInput.disabled = false;
}

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", stopTimer);
resetBtn.addEventListener("click", () => setTime(readInputsAsSeconds()));

minutesInput.addEventListener("change", () => setTime(readInputsAsSeconds()));
secondsInput.addEventListener("change", () => setTime(readInputsAsSeconds()));

presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => setTime(parseInt(btn.dataset.seconds, 10)));
});

setTime(readInputsAsSeconds());
