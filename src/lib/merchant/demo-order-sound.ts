let audioCtx: AudioContext | null = null;

export function unlockDemoOrderSound() {
  if (typeof window === "undefined") return;
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
}

export function playDemoOrderChime() {
  if (typeof window === "undefined") return;
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.value = 880;
  gain.gain.value = 0.08;
  osc.start();
  osc.stop(audioCtx.currentTime + 0.15);
  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.connect(gain2);
  gain2.connect(audioCtx.destination);
  osc2.frequency.value = 1175;
  gain2.gain.value = 0.06;
  osc2.start(audioCtx.currentTime + 0.12);
  osc2.stop(audioCtx.currentTime + 0.28);
}