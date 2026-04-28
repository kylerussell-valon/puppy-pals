// Listen to the microphone and call onClap() when the user makes a sharp loud
// noise — clap, hand-slap, "go!" shout. Tuned to favor short, percussive peaks
// over sustained noise so kids can trigger tricks without too many false alarms.
//
//   const stop = await startClapDetector(() => doTrick());
//   stop(); // when done
//
// Returns a cleanup function. Throws if mic permission is denied.

export async function startClapDetector(onClap: () => void) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });

  const ctx = new (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext
  )();
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.05;
  source.connect(analyser);

  const buf = new Uint8Array(analyser.fftSize);
  let lastClapAt = 0;
  let raf = 0;

  // Calibrate to ambient noise floor for first 600ms
  let baseline = 25;
  const startedAt = performance.now();
  const baselineSamples: number[] = [];

  function rms() {
    analyser.getByteTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = buf[i] - 128;
      sum += v * v;
    }
    return Math.sqrt(sum / buf.length);
  }

  function tick() {
    const level = rms();
    const t = performance.now();
    if (t - startedAt < 600) {
      baselineSamples.push(level);
      if (baselineSamples.length > 5) {
        baseline =
          baselineSamples.reduce((a, b) => a + b, 0) / baselineSamples.length;
      }
    } else {
      // Threshold: well above baseline AND above an absolute floor
      const threshold = Math.max(20, baseline * 4);
      if (level > threshold && t - lastClapAt > 350) {
        lastClapAt = t;
        onClap();
      }
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    source.disconnect();
    analyser.disconnect();
    stream.getTracks().forEach((t) => t.stop());
    ctx.close();
  };
}
