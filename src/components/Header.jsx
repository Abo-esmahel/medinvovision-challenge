import BrandLogo from './BrandLogo';
import FullscreenButton from './FullscreenButton';
import SoundToggle from './SoundToggle';

/**
 * الترويسة:
 * - الرئيسية: أدوات فقط (صوت/ملء شاشة).
 * - التحدي: شعار + تقدّم الجولة + أدوات، بخط أفقي هادئ.
 */
export default function Header({
  variant = 'home',
  caption = null,
  cycleProgress = null,
  soundOn = false,
  onToggleSound,
  presenterMode = false,
  onTogglePresenter,
}) {
  const isChallenge = variant === 'challenge';

  let center = <span className="site-header__spacer" aria-hidden="true" />;
  if (isChallenge && cycleProgress) {
    const { position, total } = cycleProgress;
    const ratio = total > 0 ? Math.min(1, Math.max(0, position / total)) : 0;
    center = (
      <div
        className="topbar-progress"
        role="status"
        aria-live="polite"
        aria-label={`التقدّم في الجولة: ${position} من ${total}`}
      >
        <span className="topbar-progress__label">سؤال</span>
        <span className="topbar-progress__count">
          <span className="topbar-progress__pos">{position}</span>
          <span className="topbar-progress__sep" aria-hidden="true">/</span>
          <span className="topbar-progress__total">{total}</span>
        </span>
        <span className="topbar-progress__track" aria-hidden="true">
          <span className="topbar-progress__fill" style={{ width: `${(ratio * 100).toFixed(2)}%` }} />
        </span>
      </div>
    );
  } else if (caption) {
    center = <div className="site-header__caption">{caption}</div>;
  }

  return (
    <header className={`site-header site-header--${variant} ${presenterMode ? 'is-presenter' : ''}`.trim()}>
      {isChallenge ? <BrandLogo className="site-header__logo" /> : null}
      {center}
      <div className="site-header__actions">
        <SoundToggle soundOn={soundOn} onToggle={onToggleSound} />
        <FullscreenButton />
      </div>
    </header>
  );
}
