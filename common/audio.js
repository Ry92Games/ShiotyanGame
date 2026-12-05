/**
 * キラキラしたベル・グロッケンシュピール風の音色とアルペジオで
 * かわいく明るい音楽と効果音を鳴らすモジュール
 */
const CuteAudio = (() => {
  let ctx = null;
  let isPlaying = false;
  let timerId = null;
  let step = 0;

  // キラキラした明るいメロディ（C6 = 1046.50, A5 = 880.00, G5 = 783.99, E5 = 659.25, D5 = 587.33, C5 = 523.25）
  const melody = [
    1046.50, 0, 880.00, 1046.50, 1174.66, 0, 1046.50, 880.00,
    783.99, 0, 880.00, 783.99, 659.25, 0, 783.99, 0,
    880.00, 0, 1046.50, 1174.66, 1318.51, 0, 1174.66, 1046.50,
    880.00, 0, 783.99, 0, 1046.50, 0, 0, 0
  ];

  // 高音域のキラキラ装飾音（アルペジオ・星屑パート）
  const sparkleNotes = [
    1567.98, 0, 0, 2093.00, 0, 1760.00, 0, 0,
    1318.51, 0, 0, 1567.98, 0, 1318.51, 0, 0,
    1760.00, 0, 0, 2093.00, 0, 2637.02, 0, 0,
    2093.00, 0, 1567.98, 0, 2093.00, 0, 1567.98, 2093.00
  ];

  // 優しい和音ベース
  const chordBass = [
    261.63, 0, 0, 0, 329.63, 0, 0, 0,
    220.00, 0, 0, 0, 196.00, 0, 0, 0,
    174.61, 0, 0, 0, 196.00, 0, 0, 0,
    261.63, 0, 0, 0, 261.63, 0, 0, 0
  ];

  const initContext = () => {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
  };

  // キラキラしたベル・グロッケンシュピール風の音（倍音＋速い減衰）
  const playSparkleBell = (freq, duration = 0.45, volume = 0.065) => {
    if (!ctx || freq === 0) return;
    const now = ctx.currentTime;

    // 基音
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + duration + 0.02);

    // キラキラ感を出す2倍音（オクターブ上の鈴鳴り）
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(volume * 0.35, now + 0.008);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now);
    osc2.stop(now + duration * 0.5);
  };

  // 柔らかい伴奏音
  const playSoftPad = (freq, duration = 0.6, volume = 0.035) => {
    if (!ctx || freq === 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  };

  // ボタンタップ時の「キラキラ♪」効果音
  const playClick = () => {
    initContext();
    playSparkleBell(1046.50, 0.25, 0.09);
    setTimeout(() => playSparkleBell(1318.51, 0.25, 0.09), 65);
    setTimeout(() => playSparkleBell(1567.98, 0.35, 0.09), 130);
  };

  const startBGM = () => {
    initContext();
    if (isPlaying) return;
    isPlaying = true;
    step = 0;

    const tick = () => {
      if (!isPlaying) return;
      playMelodyStep(step);
      step = (step + 1) % melody.length;
      timerId = setTimeout(tick, 230); // 軽快でキラキラしたテンポ
    };
    tick();
  };

  const playMelodyStep = (idx) => {
    if (melody[idx] > 0) {
      playSparkleBell(melody[idx], 0.42, 0.065);
    }
    if (sparkleNotes[idx] > 0) {
      playSparkleBell(sparkleNotes[idx], 0.28, 0.032);
    }
    if (chordBass[idx] > 0) {
      playSoftPad(chordBass[idx], 0.65, 0.035);
    }
  };

  const stopBGM = () => {
    isPlaying = false;
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  const toggleBGM = () => {
    if (isPlaying) {
      stopBGM();
    } else {
      startBGM();
    }
  };

  return {
    get isPlaying() { return isPlaying; },
    playClick,
    startBGM,
    stopBGM,
    toggleBGM
  };
})();
