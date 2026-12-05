
const CuteAudio = (() => {
  let ctx = null;
  let master = null;
  let reverb = null;
  let isPlaying = false;
  let timerId = null;
  let step = 0;

  const bpm = 116;
  const beat = 60 / bpm;

  // 妖精の森をイメージしたメロディ
  const melody = [
    1046.50, 1318.51, 1567.98, 1318.51,
    1174.66, 1318.51, 1760.00, 1567.98,
    1046.50, 1318.51, 1567.98, 2093.00,
    1760.00, 1567.98, 1318.51, 0
  ];

  // 星のきらめき
  const sparkle = [
    2093.00, 0, 2637.02, 0,
    2349.32, 0, 2637.02, 0,
    2093.00, 0, 2637.02, 3135.96,
    2637.02, 2093.00, 1760.00, 0
  ];

  // 柔らかい伴奏
  const bass = [
    261.63, 0, 392.00, 0,
    220.00, 0, 329.63, 0,
    261.63, 0, 392.00, 0,
    174.61, 0, 261.63, 0
  ];

  // --------------------------------------------------
  // Audio初期化
  // --------------------------------------------------

  const initContext = () => {
    if (!ctx) {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      ctx = new AudioContext();

      master = ctx.createGain();
      master.gain.value = 0.65;
      master.connect(ctx.destination);

      // 簡易リバーブ（残響）
      const length = ctx.sampleRate * 1.8;
      const impulse = ctx.createBuffer(
        2, length, ctx.sampleRate
      );

      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);

        for (let i = 0; i < length; i++) {
          const decay = Math.pow(1 - i / length, 3);
          data[i] = (Math.random() * 2 - 1) * decay * 0.25;
        }
      }

      reverb = ctx.createConvolver();
      reverb.buffer = impulse;

      const reverbGain = ctx.createGain();
      reverbGain.gain.value = 0.24;

      reverb.connect(reverbGain);
      reverbGain.connect(master);
    }

    if (ctx.state === "suspended") {
      ctx.resume();
    }
  };

  // --------------------------------------------------
  // 音の接続
  // --------------------------------------------------

  const connectSound = (node, gain, wet = true) => {
    node.connect(gain);
    gain.connect(master);

    if (wet && reverb) {
      const send = ctx.createGain();
      send.gain.value = 0.3;
      node.connect(send);
      send.connect(reverb);
    }
  };

  // --------------------------------------------------
  // キラキラしたベル音
  // --------------------------------------------------

  const playSparkleTone = (
    freq,
    duration = 0.4,
    volume = 0.06
  ) => {
    if (!ctx || freq === 0) return;

    const now = ctx.currentTime;

    // メインのベル音
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.exponentialRampToValueAtTime(
      volume, now + 0.012
    );
    gain1.gain.exponentialRampToValueAtTime(
      0.0001, now + duration
    );

    connectSound(osc1, gain1);
    osc1.start(now);
    osc1.stop(now + duration + 0.03);

    // オクターブ上のキラキラ倍音
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain2.gain.setValueAtTime(0.0001, now);
    gain2.gain.exponentialRampToValueAtTime(
      volume * 0.3, now + 0.008
    );
    gain2.gain.exponentialRampToValueAtTime(
      0.0001, now + duration * 0.45
    );

    connectSound(osc2, gain2);
    osc2.start(now);
    osc2.stop(now + duration * 0.5 + 0.02);

    // 高音の星屑
    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();

    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 3, now);

    gain3.gain.setValueAtTime(0.0001, now);
    gain3.gain.exponentialRampToValueAtTime(
      volume * 0.08, now + 0.01
    );
    gain3.gain.exponentialRampToValueAtTime(
      0.0001, now + duration * 0.3
    );

    connectSound(osc3, gain3);
    osc3.start(now);
    osc3.stop(now + duration * 0.35);
  };

  // --------------------------------------------------
  // 柔らかいマリンバ風
  // --------------------------------------------------

  const playBassTone = (
    freq,
    duration = 0.45,
    volume = 0.035
  ) => {
    if (!ctx || freq === 0) return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      volume, now + 0.025
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001, now + duration
    );

    connectSound(osc, gain, false);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  };

  // --------------------------------------------------
  // 小さな魔法の音
  // --------------------------------------------------

  const playClick = () => {
    initContext();

    playSparkleTone(1318.51, 0.25, 0.065);

    setTimeout(() => {
      playSparkleTone(1760.00, 0.3, 0.045);
    }, 65);
  };

  // --------------------------------------------------
  // ペア成立：魔法成功
  // --------------------------------------------------

  const playMatch = () => {
    initContext();

    const notes = [
      [783.99, 0],
      [1046.50, 90],
      [1318.51, 180],
      [1567.98, 280],
      [2093.00, 390]
    ];

    notes.forEach(([freq, delay], i) => {
      setTimeout(() => {
        playSparkleTone(
          freq,
          0.38,
          i === 4 ? 0.085 : 0.065
        );
      }, delay);
    });
  };

  // --------------------------------------------------
  // ミス：かわいいポヨン音
  // --------------------------------------------------

  const playMiss = () => {
    initContext();

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";

    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(
      330, now + 0.16
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      0.055, now + 0.02
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001, now + 0.24
    );

    connectSound(osc, gain, false);

    osc.start(now);
    osc.stop(now + 0.26);

    setTimeout(() => {
      playSparkleTone(523.25, 0.2, 0.025);
    }, 150);
  };

  // --------------------------------------------------
  // ゲームクリア：華やかなファンファーレ
  // --------------------------------------------------

  const playClear = () => {
    initContext();

    const notes = [
      [523.25, 0],
      [659.25, 100],
      [783.99, 200],
      [1046.50, 320],
      [1318.51, 440],
      [1567.98, 560],
      [2093.00, 720],
      [2637.02, 900]
    ];

    notes.forEach(([freq, delay], i) => {
      setTimeout(() => {
        playSparkleTone(
          freq,
          0.65,
          i >= 6 ? 0.085 : 0.065
        );
      }, delay);
    });

    // 最後に優しい和音
    setTimeout(() => {
      playBassTone(261.63, 1.0, 0.035);
      playBassTone(329.63, 1.0, 0.025);
      playBassTone(392.00, 1.0, 0.025);
    }, 950);
  };

  // --------------------------------------------------
  // ドラムロール
  // --------------------------------------------------

  const playDrumRoll = (durationMs = 1100) => {
    initContext();

    const interval = 65;
    const count = Math.floor(durationMs / interval);

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (!ctx) return;

        const now = ctx.currentTime;
        const progress = i / count;

        const bufferSize = Math.floor(
          ctx.sampleRate * 0.04
        );

        const buffer = ctx.createBuffer(
          1, bufferSize, ctx.sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let j = 0; j < bufferSize; j++) {
          data[j] =
            (Math.random() * 2 - 1) *
            Math.exp(-j / (bufferSize * 0.4));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1000 + progress * 1000;
        filter.Q.value = 1.2;

        const gain = ctx.createGain();
        gain.gain.value = 0.018 + progress * 0.045;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(master);

        noise.start(now);
      }, i * interval);
    }
  };

  // --------------------------------------------------
  // シンバル：星が弾ける音
  // --------------------------------------------------

  const playCymbal = (duration = 1.2) => {
    initContext();

    const now = ctx.currentTime;
    const bufferSize = Math.floor(
      ctx.sampleRate * duration
    );

    const buffer = ctx.createBuffer(
      1, bufferSize, ctx.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] =
        (Math.random() * 2 - 1) *
        Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 3800;

    const gain = ctx.createGain();

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      0.075, now + 0.015
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001, now + duration
    );

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);

    noise.start(now);

    playSparkleTone(1318.51, 0.55, 0.055);

    setTimeout(() => {
      playSparkleTone(2093.00, 0.65, 0.04);
    }, 120);
  };

  // --------------------------------------------------
  // BGM：妖精の森のオルゴール
  // --------------------------------------------------

  const startBGM = () => {
    initContext();

    if (isPlaying) return;

    isPlaying = true;
    step = 0;

    const tick = () => {
      if (!isPlaying) return;

      const m = melody[step];
      const s = sparkle[step];
      const b = bass[step];

      if (m > 0) {
        playSparkleTone(m, 0.48, 0.035);
      }

      if (s > 0) {
        playSparkleTone(s, 0.3, 0.018);
      }

      if (b > 0) {
        playBassTone(b, 0.48, 0.025);
      }

      step = (step + 1) % melody.length;

      timerId = setTimeout(tick, beat * 500);
    };

    tick();
  };

  // --------------------------------------------------
  // BGM停止
  // --------------------------------------------------

  const stopBGM = () => {
    isPlaying = false;

    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  // --------------------------------------------------
  // BGM ON / OFF
  // --------------------------------------------------

  const toggleBGM = () => {
    if (isPlaying) {
      stopBGM();
    } else {
      startBGM();
    }
  };

  return {
    get isPlaying() {
      return isPlaying;
    },

    playClick,
    playMatch,
    playMiss,
    playClear,
    playDrumRoll,
    playCymbal,
    startBGM,
    stopBGM,
    toggleBGM
  };
})();
