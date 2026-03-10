// ESR Alarm Sound Utility - generates tones using Web Audio API
export type AlarmSound = 'beep' | 'chime' | 'alarm' | 'gentle';

const alarmLabels: Record<AlarmSound, { en: string; ar: string }> = {
  beep: { en: 'Medical Beep', ar: 'صفير طبي' },
  chime: { en: 'Soft Chime', ar: 'رنين ناعم' },
  alarm: { en: 'Alert Alarm', ar: 'منبه تنبيه' },
  gentle: { en: 'Gentle Tone', ar: 'نغمة هادئة' },
};

export const ALARM_SOUNDS: { id: AlarmSound; en: string; ar: string }[] = Object.entries(alarmLabels).map(
  ([id, labels]) => ({ id: id as AlarmSound, ...labels })
);

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

export function playAlarmSound(sound: AlarmSound = 'beep') {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    switch (sound) {
      case 'beep': {
        // Classic medical beep: 3 short beeps
        for (let i = 0; i < 3; i++) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 880;
          osc.type = 'sine';
          gain.gain.setValueAtTime(0.4, now + i * 0.3);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.3 + 0.15);
          osc.start(now + i * 0.3);
          osc.stop(now + i * 0.3 + 0.2);
        }
        break;
      }
      case 'chime': {
        // Soft rising chime
        const freqs = [523, 659, 784];
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = freq;
          osc.type = 'sine';
          gain.gain.setValueAtTime(0.3, now + i * 0.2);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.2 + 0.5);
          osc.start(now + i * 0.2);
          osc.stop(now + i * 0.2 + 0.6);
        });
        break;
      }
      case 'alarm': {
        // Two-tone alternating alarm
        for (let i = 0; i < 4; i++) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = i % 2 === 0 ? 800 : 600;
          osc.type = 'square';
          gain.gain.setValueAtTime(0.2, now + i * 0.2);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.2 + 0.18);
          osc.start(now + i * 0.2);
          osc.stop(now + i * 0.2 + 0.2);
        }
        break;
      }
      case 'gentle': {
        // Single gentle tone with fade
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 440;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        osc.start(now);
        osc.stop(now + 1.6);
        break;
      }
    }
  } catch (e) {
    console.warn('Audio playback failed:', e);
  }
}

export function getStoredAlarmSound(): AlarmSound {
  return (localStorage.getItem('lms_esr_alarm') as AlarmSound) || 'beep';
}

export function setStoredAlarmSound(sound: AlarmSound) {
  localStorage.setItem('lms_esr_alarm', sound);
}
