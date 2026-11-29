// Standard Albanian audio engine
// Primary: Pre-generated static MP3s (Microsoft Neural sq-AL-AnilaNeural, replaceable with human recordings)
// Fallback: MyMemory TTS -> Google TTS stream -> Browser SpeechSynthesis

import { AUDIO_MANIFEST } from '../data/audioManifest';

const BASE_PREFIX = process.env.NEXT_PUBLIC_BASE_PATH
  ? `/${process.env.NEXT_PUBLIC_BASE_PATH.replace(/^\/+|\/+$/g, '')}`
  : '';

class SoundManager {
  private audioCtx: AudioContext | null = null;
  private audioCache = new Map<string, string>(); // text -> blob or static URL
  private speechRate = 0.95;
  private currentAudio: HTMLAudioElement | null = null;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) this.audioCtx = new AudioCtxClass();
    }
    if (this.audioCtx?.state === 'suspended') this.audioCtx.resume();
    return this.audioCtx;
  }

  setSpeechRate(rate: number) {
    this.speechRate = Math.max(0.6, Math.min(1.2, rate));
  }

  getSpeechRate(): number {
    return this.speechRate;
  }

  // Pleasant success chime C5 -> E5 -> G5
  playCorrectSound() {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now);
      osc1.frequency.setValueAtTime(659.25, now + 0.1);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(783.99, now + 0.1);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
      osc1.start(now); osc2.start(now + 0.1);
      osc1.stop(now + 0.45); osc2.stop(now + 0.45);
    } catch {}
  }

  // Low mistake tone
  playMistakeSound() {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(160, now + 0.25);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.3);
    } catch {}
  }

  private playUrl(url: string): Promise<boolean> {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.playbackRate = this.speechRate;
      this.currentAudio = audio;
      audio.onended = () => resolve(true);
      audio.onerror = () => resolve(false);
      audio.play().catch(() => resolve(false));
    });
  }

  private async fetchMyMemory(text: string): Promise<string | null> {
    const cached = this.audioCache.get('mm:' + text);
    if (cached) return cached;
    try {
      const url = `https://api.mymemory.translated.net/api/tts?q=${encodeURIComponent(text)}&lang=sq-AL`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const blob = await res.blob();
      if (!blob.size) return null;
      const objUrl = URL.createObjectURL(blob);
      this.audioCache.set('mm:' + text, objUrl);
      return objUrl;
    } catch {
      return null;
    }
  }

  // Speaks Standard Albanian: local pre-generated MP3 first, then TTS fallbacks
  async speakAlbanian(text: string) {
    if (typeof window === 'undefined' || !text.trim()) return;
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    const cleanText = text.trim();

    // 1. Primary: Pre-generated static MP3 (sq-AL-AnilaNeural or human recording)
    const staticFile = AUDIO_MANIFEST[cleanText];
    if (staticFile) {
      const ok = await this.playUrl(`${BASE_PREFIX}/audio/${staticFile}`);
      if (ok) return;
    }

    // 2. Fallback: MyMemory TTS for dynamic/unlisted phrases
    const mmUrl = await this.fetchMyMemory(cleanText);
    if (mmUrl && (await this.playUrl(mmUrl))) return;

    // 3. Fallback: Google TTS stream
    const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=sq&q=${encodeURIComponent(cleanText)}&speed=${this.speechRate}`;
    if (await this.playUrl(googleUrl)) return;

    // 4. Final fallback: browser SpeechSynthesis
    this.fallbackSpeechSynthesis(cleanText);
  }

  private fallbackSpeechSynthesis(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = this.speechRate;
      utterance.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const sqVoice = voices.find((v) => v.lang.startsWith('sq') || v.lang.includes('Albanian'));
      if (sqVoice) {
        utterance.voice = sqVoice;
        utterance.lang = 'sq-AL';
      } else {
        const itVoice = voices.find((v) => v.lang.startsWith('it'));
        if (itVoice) { utterance.voice = itVoice; utterance.lang = 'it-IT'; }
        else utterance.lang = 'de-DE';
      }
      window.speechSynthesis.speak(utterance);
    } catch {}
  }
}

export const soundManager = new SoundManager();
