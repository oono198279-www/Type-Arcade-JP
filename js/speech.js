export function speechRate(value) {
  return Number.isFinite(value) ? Math.min(20, Math.max(5, Math.round(value * 10))) / 10 : 1;
}

export function createNarrator(synth = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance) {
  let active = null;

  function localVoice() {
    if (typeof Utterance !== 'function') return undefined;
    try {
      return synth?.getVoices().find(voice => voice.localService === true && /^ja(?:[-_]|$)/i.test(voice.lang));
    } catch {
      return undefined;
    }
  }

  function stop() {
    if (!active) return;
    active = null;
    try { synth.cancel(); } catch { /* Speech is optional. */ }
  }

  function read(reading, rate) {
    stop();
    // Use only the stored kana reading, never the display text.
    if (typeof reading !== 'string' || !/[ぁ-ゖァ-ヺ]/u.test(reading) ||
        !/^[ぁ-ゖァ-ヺー、。！？・「」 \u3000]+$/u.test(reading)) return false;
    const voice = localVoice();
    if (!voice) return false;
    try {
      const utterance = new Utterance(reading);
      utterance.voice = voice;
      utterance.lang = 'ja-JP';
      utterance.rate = speechRate(rate);
      utterance.onend = utterance.onerror = () => {
        if (active === utterance) active = null;
      };
      active = utterance;
      synth.speak(utterance);
      return true;
    } catch {
      active = null;
      return false;
    }
  }

  return {read, stop, available: () => Boolean(localVoice())};
}
