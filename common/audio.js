/**
 * 外部音声ファイル不要でかわいいオルゴール風の音楽と効果音を鳴らすモジュール
 */
const CuteAudio = (() => {
  let ctx = null;
  let isPlaying = false;
  let timerId = null;
  let step = 0;

  // キラキラ星＆オリジナル風のかわいいメロディ（周波数Hz）
  const melody = [
    523.25, 523.25, 783.99, 783.99, 880.00, 880.00, 783.99, 0, // ドドソソララソ
    698.46, 698.46, 659.25, 659.25, 587.33, 587.33, 523.25, 0, // ファファミミレレド
    783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33, 0, // ソソファファミミレ
    783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33, 0  // ソソファファミミレ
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

  // 単音を優しく鳴らす（オルゴール風エンベロープ）
  const playNote = (freq, duration = 0.35, volume = 0.08) => {
    if (!ctx || freq === 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine'; // 丸みのある優しい音色
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  };

  // ボタンを押したときの「ピロリン♪」という効果音
  const playClick = () => {
    initContext();
    playNote(880.00, 0.12, 0.12); // ラ
    setTimeout(() => playNote(1174.66, 0.2, 0.12), 70); // 高いレ
  };

  const startBGM = () => {
    initContext();
    if (isPlaying) return;
    isPlaying = true;
    step = 0;

    const tick = () => {
      if (!isPlaying) return;
      playNote(melody[step], 0.38, 0.06);
      step = (step + 1) % melody.length;
      timerId = setTimeout(tick, 360); // テンポ設定
    };
    tick();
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
