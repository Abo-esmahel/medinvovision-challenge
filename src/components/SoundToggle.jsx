import { SoundOffIcon, SoundOnIcon } from './Icons';

/**
 * زر تشغيل/كتم المؤثرات الصوتية.
 */
export default function SoundToggle({ soundOn = false, onToggle, className = '' }) {
  const label = soundOn ? 'إيقاف الصوت' : 'تشغيل الصوت';
  const Icon = soundOn ? SoundOnIcon : SoundOffIcon;

  return (
    <button
      type="button"
      className={`control-button sound-button ${soundOn ? 'is-on' : ''} ${className}`.trim()}
      onClick={onToggle}
      aria-label={label}
      aria-pressed={soundOn}
      title={label}
    >
      <Icon />
      <span className="control-button__label">الصوت</span>
    </button>
  );
}
