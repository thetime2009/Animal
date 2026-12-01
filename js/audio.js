window.AnimalBoard = window.AnimalBoard || {};

(function (ns) {
  let audioCtx = null;
  let currentAudio = null;
  let stopTimer = null;
  let fadeTimer = null;

  const REAL_SOUND_MAP = {
    dog: { src: 'assets/sounds/dog.mp3', rate: 1.0 },
    cat: { src: 'assets/sounds/cat.mp3', rate: 1.0 },
    bear: { src: 'assets/sounds/bear.mp3', rate: 1.0 },
    buffalo: { src: 'assets/sounds/buffalo.mp3', rate: 1.0 },
    cow: { src: 'assets/sounds/cow.mp3', rate: 1.0 },
    bat: { src: 'assets/sounds/bat.mp3', rate: 1.0 },
    goat: { src: 'assets/sounds/goat.mp3', rate: 1.0 },
    camel: { src: 'assets/sounds/camel.mp3', rate: 1.0 },
    deer: { src: 'assets/sounds/deer.mp3', rate: 1.0 },
    rhino: { src: 'assets/sounds/buffalo.mp3', rate: 0.72 },
    sheep: { src: 'assets/sounds/sheep.mp3', rate: 1.0 },
    duck: { src: 'assets/sounds/duck.mp3', rate: 1.0 },
    frog: { src: 'assets/sounds/frog.mp3', rate: 1.0 },
    elephant: { src: 'assets/sounds/elephant.mp3', rate: 1.0 },
    bird: { src: 'assets/sounds/bird.mp3', rate: 1.0 },
    crow: { src: 'assets/sounds/bird.mp3', rate: 0.65 },
    hawk: { src: 'assets/sounds/bird.mp3', rate: 1.35 },
    lion: { src: 'assets/sounds/lion.mp3', rate: 1.0 },
    tiger: { src: 'assets/sounds/lion.mp3', rate: 0.85 },
    dinosaur: { src: 'assets/sounds/lion.mp3', rate: 0.62 },
    hippo: { src: 'assets/sounds/bear.mp3', rate: 0.7 },
    crocodile: { src: 'assets/sounds/bear.mp3', rate: 0.78 },
    horse: { src: 'assets/sounds/horse.mp3', rate: 1.0 },
    wolf: { src: 'assets/sounds/wolf.mp3', rate: 1.0 },
    pig: { src: 'assets/sounds/pig.mp3', rate: 1.0 },
    rooster: { src: 'assets/sounds/rooster.mp3', rate: 1.0 },
    chicken: { src: 'assets/sounds/chicken.mp3', rate: 1.0 },
    turkey: { src: 'assets/sounds/chicken.mp3', rate: 0.72 },
    penguin: { src: 'assets/sounds/duck.mp3', rate: 1.32 },
    owl: { src: 'assets/sounds/owl.mp3', rate: 1.0 },
    bee: { src: 'assets/sounds/bee.mp3', rate: 1.0 }
  };

  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function stopCurrentAudio() {
    clearTimeout(stopTimer);
    clearInterval(fadeTimer);
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {}
      currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function playSynthFallback(type, onDone) {
    const ctx = getAudioCtx();
    if (!ctx) {
      if (onDone) setTimeout(onDone, 400);
      return;
    }
    const now = ctx.currentTime;
    let totalMs = 700;

    if (type === 'snake') {
      [0, 0.42].forEach((offset) => {
        const dur = 0.36;
        const bufferSize = Math.floor(ctx.sampleRate * dur);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(5400, now + offset);
        filter.Q.value = 1.6;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.28, now + offset + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
        noise.connect(filter).connect(gain).connect(ctx.destination);
        noise.start(now + offset);
      });
      totalMs = 850;
    } else if (type === 'whale') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.8);
      osc.frequency.exponentialRampToValueAtTime(170, now + 1.3);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.38);
      totalMs = 1400;
    } else if (type === 'mouse' || type === 'otter') {
      [0, 0.16, 0.32].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1900, now + offset);
        osc.frequency.exponentialRampToValueAtTime(2700, now + offset + 0.07);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.14, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.1);
      });
      totalMs = 480;
    } else if (type === 'ape' || type === 'hyena') {
      [0, 0.2, 0.4, 0.6].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const base = type === 'hyena' ? 520 + idx * 60 : 320 + idx * 45;
        osc.frequency.setValueAtTime(base, now + offset);
        osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + offset + 0.12);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.2, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);
      });
      totalMs = 800;
    } else if (type === 'butterfly' || type === 'shark' || type === 'lizard' || type === 'rabbit') {
      const dur = 0.45;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = type === 'shark' ? 'lowpass' : 'bandpass';
      filter.frequency.setValueAtTime(type === 'shark' ? 500 : 2200, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
      totalMs = 500;
    } else if (type === 'car') {
      [0, 0.24].forEach((offset) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(415, now + offset);
        osc2.frequency.setValueAtTime(523, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(now + offset);
        osc2.start(now + offset);
        osc1.stop(now + offset + 0.19);
        osc2.stop(now + offset + 0.19);
      });
      totalMs = 500;
    } else {
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.38);
      });
      totalMs = 550;
    }

    if (onDone) {
      stopTimer = setTimeout(onDone, totalMs);
    }
  }

  function playSynthSound(item, opts = {}) {
    stopCurrentAudio();
    const maxDurationMs = Math.max(1500, Math.min(3500, (opts.durationSec || 2) * 1000));
    const onDone = opts.onDone || null;

    const realSpec = REAL_SOUND_MAP[item.sound];
    const audioSrc = item.audioUrl || (realSpec ? realSpec.src : null);

    if (audioSrc) {
      const audio = new Audio(audioSrc);
      if (!item.audioUrl && realSpec && realSpec.rate) {
        audio.playbackRate = realSpec.rate;
      }
      currentAudio = audio;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(stopTimer);
        clearInterval(fadeTimer);
        if (currentAudio === audio) currentAudio = null;
        if (onDone) onDone();
      };

      audio.addEventListener('ended', finish, { once: true });

      stopTimer = setTimeout(() => {
        if (finished || currentAudio !== audio) return;
        fadeTimer = setInterval(() => {
          if (audio.volume > 0.12) {
            audio.volume = Math.max(0, audio.volume - 0.15);
          } else {
            try { audio.pause(); } catch (e) {}
            finish();
          }
        }, 40);
      }, maxDurationMs);

      audio.play().catch(() => {
        clearTimeout(stopTimer);
        clearInterval(fadeTimer);
        if (currentAudio === audio) currentAudio = null;
        playSynthFallback(item.sound, onDone);
      });
      return;
    }

    playSynthFallback(item.sound || 'chime', onDone);
  }

  function speakWord(item, bilingual) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const uTh = new SpeechSynthesisUtterance(item.th);
      uTh.lang = 'th-TH';
      uTh.rate = 0.95;
      window.speechSynthesis.speak(uTh);
      if (bilingual && item.en) {
        const uEn = new SpeechSynthesisUtterance(item.en);
        uEn.lang = 'en-US';
        uEn.rate = 0.95;
        window.speechSynthesis.speak(uEn);
      }
    } catch (e) {}
  }

  ns.audio = {
    playSynthSound,
    speakWord,
    stopCurrentAudio
  };
})(window.AnimalBoard);
