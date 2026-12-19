import BrandLogo from './BrandLogo';
import Header from './Header';
import { ArrowLeftIcon } from './Icons';

const FIELDS = ['الطب', 'الهندسة', 'التقنية', 'العلوم'];

/**
 * الصفحة الرئيسية — مشهد حرّ:
 * الشعار في مركز تكوين مداريّ مفتوح (بلا إطار أو بطاقة)،
 * والمحتوى النصي في عمود موازٍ. الحركة تسلسلية من الخلفية إلى الفعل.
 */
export default function HomePage({ onStart, soundOn = false, onToggleSound, leaving = false }) {
  return (
    <div className={`home-page page ${leaving ? 'page--leaving' : ''}`.trim()}>
      <Header variant="home" soundOn={soundOn} onToggleSound={onToggleSound} />

      <main className="home-main">
        <div className="hero">
          <div className="hero__layout">
            {/* ---------- Content (right in RTL) ---------- */}
            <div className="hero__content">
              <p className="hero__eyebrow">
                <span className="hero__eyebrow-label">تحدّي التفكير والابتكار الطبي</span>
                <span className="hero__eyebrow-sep" aria-hidden="true">/</span>
                <span className="hero__eyebrow-org">MedInvovision</span>
              </p>

              <h1 id="home-title" className="hero__title">
                <span className="hero__title-line">فكّر بعمق</span>
                <span className="hero__title-line hero__title-line--second">
                  <span className="hero__title-line--accent">ناقش بوضوح</span>
                  <span className="hero__title-dot" aria-hidden="true" />
                </span>
              </h1>

              <p className="hero__lead">
                أسئلة مفتوحة عند تقاطع الطب والهندسة والعلوم، صُمّمت
                لتفتح حواراً واعياً — لا لاختبار إجابة محفوظة.
              </p>

              <div className="hero__actions">
                <button type="button" className="btn btn--primary btn--hero" onClick={onStart}>
                  <span>ابدأ التحدي</span>
                  <span className="btn__icon" aria-hidden="true">
                    <ArrowLeftIcon />
                  </span>
                </button>

                <div className="hero__meta">
                  <span className="hero__meta-value">30</span>
                  <span className="hero__meta-label">ثانية لكل سؤال</span>
                </div>
              </div>

              <div className="hero__notes">
                <div className="hero__note">
                  <span className="hero__note-marker" aria-hidden="true" />
                  <p>لا توجد إجابة صحيحة واحدة — المهم هو كيف تفكّر ولماذا.</p>
                </div>
                <div className="hero__note">
                  <span className="hero__note-marker" aria-hidden="true" />
                  <p>بعد انتهاء الوقت تظهر ثلاث وجهات نظر لفتح النقاش.</p>
                </div>
              </div>
            </div>

            {/* ---------- Free orbital composition (left in RTL) ---------- */}
            <div className="hero__stage">
              <div className="hero__halo" aria-hidden="true" />

              <div className="hero__stage-decor" aria-hidden="true">
                <span className="hero__axis hero__axis--h" />
                <span className="hero__axis hero__axis--v" />

                <svg className="hero__orbit hero__orbit--outer" viewBox="0 0 520 520">
                  <circle className="orbit-line orbit-line--outer" cx="260" cy="260" r="248" />
                  <circle className="orbit-dash" cx="260" cy="260" r="224" />
                  <path className="orbit-arc" d="M 260 12 A 248 248 0 0 1 508 260" />
                  <circle className="orbit-node" cx="508" cy="260" r="4" />
                </svg>

                <svg className="hero__orbit hero__orbit--inner" viewBox="0 0 520 520">
                  <ellipse className="orbit-line orbit-line--blue" cx="260" cy="260" rx="206" ry="116" transform="rotate(-27 260 260)" />
                  <ellipse className="orbit-line orbit-line--faint" cx="260" cy="260" rx="206" ry="116" transform="rotate(63 260 260)" />
                  <circle className="orbit-node orbit-node--yellow" cx="454" cy="260" r="3.5" />
                </svg>

                <svg className="hero__orbit hero__orbit--accent" viewBox="0 0 520 520">
                  <circle className="orbit-dash orbit-dash--purple" cx="260" cy="260" r="158" />
                  <path className="orbit-arc orbit-arc--purple" d="M 260 102 A 158 158 0 0 1 418 260" />
                  <circle className="orbit-node orbit-node--purple" cx="260" cy="102" r="3" />
                </svg>

                <span className="hero__tick hero__tick--1" />
                <span className="hero__tick hero__tick--2" />
                <span className="hero__tick hero__tick--3" />

                <span className="hero__beacon hero__beacon--a" />
                <span className="hero__beacon hero__beacon--b" />
                <span className="hero__beacon hero__beacon--c" />

              </div>

              <div className="hero__logo-wrap">
                <BrandLogo className="hero__logo" />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="home-footer">
        <div className="home-footer__disciplines">
          <p className="home-footer__label">مجالات الحوار</p>
          <ul className="home-footer__list">
            {FIELDS.map((field) => (
              <li className="home-footer__item" key={field}>
                {field}
              </li>
            ))}
          </ul>
        </div>
        <p className="home-footer__motto">مساحة آمنة للتفكير المختلف والنقاش العلمي البنّاء.</p>
      </footer>
    </div>
  );
}
