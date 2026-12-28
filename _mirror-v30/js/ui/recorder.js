/**
 * Enregistreur vocal de démonstration.
 * Utilise le vrai micro (getUserMedia + MediaRecorder + AnalyserNode) quand
 * il est disponible et autorisé ; sinon il simule chronomètre et forme d’onde.
 * Aucun son n’est envoyé : le blob reste en mémoire pour la session.
 */

export function createRecorder({ onTick, onLevel, onFallback } = {}) {
  const state = {
    active: false,
    simulated: false,
    duration: 0,
    blob: null,
    url: null,
    error: null,
  };
  let stream = null;
  let mediaRecorder = null;
  let chunks = [];
  let audioContext = null;
  let analyser = null;
  let levelData = null;
  let raf = 0;
  let timer = 0;
  let startedAt = 0;

  function tick() {
    state.duration = (Date.now() - startedAt) / 1000;
    onTick?.(state.duration);
  }

  function loop() {
    if (!state.active) return;
    if (analyser && onLevel) {
      analyser.getByteFrequencyData(levelData);
      onLevel(Array.from(levelData).map((value) => 6 + Math.round((value / 255) * 28)));
    } else if (state.simulated && onLevel) {
      onLevel(Array.from({ length: 26 }, (_, i) => 8 + Math.round(Math.abs(Math.sin(Date.now() / 220 + i / 3)) * 24)));
    }
    raf = requestAnimationFrame(loop);
  }

  async function start() {
    if (state.active) return;
    state.active = true;
    state.simulated = false;
    state.duration = 0;
    state.blob = null;
    state.error = null;
    if (state.url) {
      try {
        URL.revokeObjectURL(state.url);
      } catch {
        /* ignore */
      }
      state.url = null;
    }
    chunks = [];
    startedAt = Date.now();
    timer = setInterval(tick, 200);
    onTick?.(0);

    const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    if (canRecord) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size) chunks.push(event.data);
        };
        mediaRecorder.start();
        const Context = window.AudioContext || window.webkitAudioContext;
        if (Context) {
          audioContext = new Context();
          const source = audioContext.createMediaStreamSource(stream);
          analyser = audioContext.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          levelData = new Uint8Array(analyser.frequencyBinCount);
        }
        raf = requestAnimationFrame(loop);
        return { simulated: false };
      } catch {
        state.simulated = true;
        state.error = 'denied';
        stopTracks();
        onFallback?.();
      }
    } else {
      state.simulated = true;
      state.error = 'unavailable';
      onFallback?.();
    }
    raf = requestAnimationFrame(loop);
    return { simulated: true };
  }

  function stopTracks() {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      stream = null;
    }
  }

  function stop() {
    return new Promise((resolve) => {
      if (!state.active) {
        resolve({ ...state });
        return;
      }
      state.active = false;
      clearInterval(timer);
      cancelAnimationFrame(raf);
      state.duration = Math.max(1, (Date.now() - startedAt) / 1000);

      const finish = () => {
        try {
          audioContext?.close?.();
        } catch {
          /* ignore */
        }
        audioContext = null;
        analyser = null;
        stopTracks();
        if (state.blob) {
          try {
            state.url = URL.createObjectURL(state.blob);
          } catch {
            state.url = null;
          }
        }
        resolve({ ...state });
      };

      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.onstop = () => {
          if (chunks.length) {
            try {
              state.blob = new Blob(chunks, { type: mediaRecorder.mimeType || 'audio/webm' });
            } catch {
              state.blob = null;
            }
          }
          mediaRecorder = null;
          finish();
        };
        try {
          mediaRecorder.stop();
        } catch {
          mediaRecorder = null;
          finish();
        }
      } else {
        finish();
      }
    });
  }

  function cancel() {
    state.active = false;
    clearInterval(timer);
    cancelAnimationFrame(raf);
    try {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    } catch {
      /* ignore */
    }
    mediaRecorder = null;
    try {
      audioContext?.close?.();
    } catch {
      /* ignore */
    }
    audioContext = null;
    analyser = null;
    stopTracks();
    if (state.url) {
      try {
        URL.revokeObjectURL(state.url);
      } catch {
        /* ignore */
      }
    }
    state.url = null;
    state.blob = null;
    state.duration = 0;
    state.active = false;
  }

  return { state, start, stop, cancel };
}
