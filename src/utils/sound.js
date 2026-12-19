/**
 * مؤثرات صوتية خفيفة مولّدة بالكامل عبر Web Audio API (بدون أي ملفات صوتية).
 * - لا يُنشأ سياق الصوت إلا بعد تفاعل المستخدم (نقرة على زر الصوت أو البدء) لتجنّب
 *   حظر التشغيل التلقائي في المتصفحات.
 * - كل الأصوات قصيرة ومنخفضة الشدّة ولا تتعارض مع المحادثة أثناء الفعالية.
 * - أي فشل في تهيئة الصوت يُتجاهل بهدوء فلا يتأثر عمل الواجهة.
 */

let audioContext = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioContext) {
    try {
      audioContext = new AudioCtor();
    } catch {
      audioContext = null;
    }
  }
  return audioContext;
}

/** يُستدعى داخل تفاعل مستخدم (نقرة) لفتح قفل الصوت في المتصفح. */
export function unlockAudio() {
  const context = getAudioContext();
  if (!context) return;
  try {
    if (context.state === 'suspended') {
      context.resume().catch(() => {});
    }
  } catch {
    // تجاهل بهدوء
  }
}

function playTone(context, { freq, start = 0, duration = 0.16, type = 'sine', gain = 0.04, glideTo = null }) {
  const oscillator = context.createOscillator();
  const gainNode = context.createGain();
  const startAt = context.currentTime + start;
  const peakAt = startAt + Math.min(0.025, duration * 0.3);
  const endAt = startAt + duration;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, startAt);
  if (glideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(glideTo, endAt);
  }

  gainNode.gain.setValueAtTime(0.0001, startAt);
  gainNode.gain.exponentialRampToValueAtTime(gain, peakAt);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, endAt);

  oscillator.connect(gainNode);
  gainNode.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(endAt + 0.05);
  oscillator.onended = () => {
    try {
      oscillator.disconnect();
      gainNode.disconnect();
    } catch {
      // تجاهل بهدوء
    }
  };
}

export const SOUND_CUES = {
  /** بدء التحدي: نغمة صاعدة هادئة. */
  start: [
    { freq: 440, duration: 0.16, gain: 0.04, glideTo: 660 },
    { freq: 660, start: 0.09, duration: 0.24, gain: 0.035, glideTo: 880 },
  ],
  /** الانتقال إلى سؤال جديد: نقرة نغمية قصيرة. */
  next: [{ freq: 620, duration: 0.11, gain: 0.028, glideTo: 760 }],
  /** الثانية الأخيرة من العدّ: نقرة خفيفة قصيرة. */
  tick: [{ freq: 1040, duration: 0.07, gain: 0.02, type: 'triangle' }],
  /** انتهاء الوقت: ثلاث نغمات قصيرة صاعدة. */
  finish: [
    { freq: 660, duration: 0.5, gain: 0.035 },
    { freq: 880, start: 0.09, duration: 0.5, gain: 0.032 },
    { freq: 1320, start: 0.18, duration: 0.56, gain: 0.026 },
  ],
  /** تأكيد تشغيل الصوت أو إيقافه. */
  toggle: [{ freq: 720, duration: 0.09, gain: 0.026 }],
};

/**
 * @param {keyof typeof SOUND_CUES} cue
 */
export function playCue(cue) {
  const notes = SOUND_CUES[cue];
  const context = getAudioContext();
  if (!context || !notes) return;
  try {
    if (context.state === 'suspended') {
      context.resume().catch(() => {});
    }
    notes.forEach((note) => playTone(context, note));
  } catch {
    // تجاهل بهدوء
  }
}
