/**
 * أيقونات صلبة (Solid) بسيطة مرسومة داخلياً لتجنّب أي اعتماد خارجي أو نصوص إضافية.
 * جميعها aria-hidden لأن النص المجاور يكفي لقارئ الشاشة.
 */

function Svg({ children, viewBox = '0 0 24 24', className = '', ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      className={`icon ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/** سهم متجه إلى اليسار (اتجاه التقدّم في الواجهة العربية). */
export function ArrowLeftIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M20 11H7.83l4.88-4.88a1 1 0 0 0-1.42-1.42l-6.59 6.59a1 1 0 0 0 0 1.42l6.59 6.59a1 1 0 1 0 1.42-1.42L7.83 13H20a1 1 0 0 0 0-2Z"
      />
    </Svg>
  );
}

/** زر البدء: مثلث تشغيل متجه إلى اليسار. */
export function PlayIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M18.6 11.2 7.4 4.3A1 1 0 0 0 5.9 5.1v13.8a1 1 0 0 0 1.5.85l11.2-6.9a1 1 0 0 0 0-1.7Z"
      />
    </Svg>
  );
}

export function HomeIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M12.7 2.3a1 1 0 0 0-1.4 0l-8.5 8.2A1 1 0 0 0 3.5 12H5v8a1 1 0 0 0 1 1h4.2v-5.6h3.6V21H18a1 1 0 0 0 1-1v-8h1.5a1 1 0 0 0 .7-1.7l-8.5-8Z"
      />
    </Svg>
  );
}

export function FullscreenIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M4 9V4h5a1 1 0 1 0 0-2H3a1 1 0 0 0-1 1v6a1 1 0 1 0 2 0Zm5 11H4v-5a1 1 0 1 0-2 0v6a1 1 0 0 0 1 1h6a1 1 0 1 0 0-2Zm11-6a1 1 0 0 0-1 1v5h-5a1 1 0 1 0 0 2h6a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1ZM15 4h5v5a1 1 0 1 0 2 0V3a1 1 0 0 0-1-1h-6a1 1 0 1 0 0 2Z"
      />
    </Svg>
  );
}

export function ExitFullscreenIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M9 4a1 1 0 0 0-1 1v4H4a1 1 0 1 0 0 2h5a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1Zm11 9h-5a1 1 0 0 0-1 1v5a1 1 0 1 0 2 0v-4h4a1 1 0 1 0 0-2ZM9 15a1 1 0 0 0-1 1v4a1 1 0 1 0 2 0v-4h5a1 1 0 1 0 0-2H9v1Zm11-5h-5a1 1 0 0 0 0 2h4v4a1 1 0 1 0 2 0v-5a1 1 0 0 0-1-1Z"
      />
    </Svg>
  );
}

export function SparkIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M12 1.8c.5 0 .9.3 1 .8l1.6 5.1a2 2 0 0 0 1.3 1.3l5.1 1.6a1.05 1.05 0 0 1 0 2l-5.1 1.6a2 2 0 0 0-1.3 1.3L13 20.6a1.05 1.05 0 0 1-2 0l-1.6-5.1a2 2 0 0 0-1.3-1.3L3 12.6a1.05 1.05 0 0 1 0-2l5.1-1.6a2 2 0 0 0 1.3-1.3L11 2.6c.1-.5.5-.8 1-.8Zm7.2 14.1c.3 0 .5.2.6.4l.5 1.7 1.7.5a.65.65 0 0 1 0 1.2l-1.7.5-.5 1.7a.65.65 0 0 1-1.2 0l-.5-1.7-1.7-.5a.65.65 0 0 1 0-1.2l1.7-.5.5-1.7c.1-.2.3-.4.6-.4Z"
      />
    </Svg>
  );
}

export function ClockIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.6a1 1 0 0 1-1 .4H8a1 1 0 1 1 0-2h3V7a1 1 0 1 1 2 0v5a1 1 0 0 1 0 .6Z"
      />
    </Svg>
  );
}

/** أيقونة شبكة مترابطة ترمز إلى تداخل التخصصات. */
export function NetworkIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        d="m6.2 8.1 5.9-2.7 5.7 4.9-3.4 6.2-7.4.4L4 11.4l2.2-3.3Zm5.9-2.7 3.8 8.9m-9.7-6.2 9.7 6.2M8.2 9.3l6.2 7.6"
      />
      <circle cx="6.2" cy="8.1" r="2.1" fill="currentColor" />
      <circle cx="12.1" cy="5.4" r="1.6" fill="currentColor" />
      <circle cx="17.8" cy="10.3" r="2" fill="currentColor" />
      <circle cx="14.4" cy="16.5" r="1.8" fill="currentColor" />
      <circle cx="7" cy="16.9" r="1.5" fill="currentColor" />
      <circle cx="4" cy="11.4" r="1.7" fill="currentColor" />
    </Svg>
  );
}

/** أيقونة مؤشر حركة للتفاعل مع المشهد الثلاثي. */
export function PointerIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M6.2 2.8a1 1 0 0 1 1.5-.9l10.8 7.3a1 1 0 0 1-.35 1.82l-4.2.8a1 1 0 0 0-.72.58l-1.72 3.9a1 1 0 0 1-1.86-.2L6.2 2.8Z"
      />
      <path
        fill="currentColor"
        d="M4.3 5.9a.8.8 0 0 1 .2 1.1l-.8 1.2a.8.8 0 0 1-1.3-.9l.8-1.2a.8.8 0 0 1 1.1-.2Zm-.7 5.5a.8.8 0 0 1-.1 1.1l-1 .8a.8.8 0 0 1-1-1.2l1-.8a.8.8 0 0 1 1.1.1Zm13.9 5.2a.8.8 0 0 1 1.1-.2l1.2.8a.8.8 0 0 1-.9 1.3l-1.2-.8a.8.8 0 0 1-.2-1.1Zm-3.1 3a.8.8 0 0 1 1 .5l.4 1.2a.8.8 0 0 1-1.5.5l-.4-1.2a.8.8 0 0 1 .5-1Z"
      />
    </Svg>
  );
}

/** علامة اقتباس زخرفية تسبق نص السؤال. */
export function QuoteIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        transform="translate(24 0) scale(-1 1)"
        d="M6 17h3l2-4V7H5v6h3l-2 4Zm8 0h3l2-4V7h-6v6h3l-2 4Z"
      />
    </Svg>
  );
}

/** صوت مفعّل: مكبّر صوت مع موجات. */
export function SoundOnIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M12.6 3.2a1 1 0 0 0-1.65-.76L6.4 6.2H3.9A1.9 1.9 0 0 0 2 8.1v7.8a1.9 1.9 0 0 0 1.9 1.9h2.5l4.55 3.76a1 1 0 0 0 1.65-.76V3.2Z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        d="M15.7 8.5a5.1 5.1 0 0 1 0 7M18.6 5.6a9.3 9.3 0 0 1 0 12.8"
      />
    </Svg>
  );
}

/** صوت مكتوم: مكبّر صوت مع شارة إغلاق. */
export function SoundOffIcon(props) {
  return (
    <Svg {...props}>
      <path
        fill="currentColor"
        d="M12.6 3.2a1 1 0 0 0-1.65-.76L6.4 6.2H3.9A1.9 1.9 0 0 0 2 8.1v7.8a1.9 1.9 0 0 0 1.9 1.9h2.5l4.55 3.76a1 1 0 0 0 1.65-.76V3.2Z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        d="m16 9.3 5.2 5.4m0-5.4L16 14.7"
      />
    </Svg>
  );
}

export function PauseIcon(props) {
  return (
    <Svg {...props}>
      <path fill="currentColor" d="M7.5 5.5A1 1 0 0 1 8.5 4.5h1A1 1 0 0 1 10.5 5.5v13a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-13Zm6 0A1 1 0 0 1 14.5 4.5h1A1 1 0 0 1 16.5 5.5v13a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-13Z" />
    </Svg>
  );
}

export function RevealIcon(props) {
  return (
    <Svg {...props}>
      <path fill="currentColor" d="M12 5c-4.7 0-8.7 2.9-10.3 7 .2.5 2.8 7 10.3 7s10.1-6.5 10.3-7C20.7 7.9 16.7 5 12 5Zm0 11.2A4.2 4.2 0 1 1 12 7.8a4.2 4.2 0 0 1 0 8.4Zm0-2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" />
    </Svg>
  );
}

export function ReplayIcon(props) {
  return (
    <Svg {...props}>
      <path fill="currentColor" d="M7.2 7.2h3.1a1 1 0 1 0 0-2H4.8a1 1 0 0 0-1 1v5.5a1 1 0 1 0 2 0V8.9a7 7 0 1 0 2.1-2.5 1 1 0 0 0 1.5 1.33A5 5 0 1 1 7.2 7.2Z" />
    </Svg>
  );
}

export function PresentIcon(props) {
  return (
    <Svg {...props}>
      <path fill="currentColor" d="M4 4.5A1.5 1.5 0 0 0 2.5 6v8A1.5 1.5 0 0 0 4 15.5h6.2l-1.7 2.4a1 1 0 1 0 1.64 1.15L12 16.4l1.86 2.65a1 1 0 1 0 1.64-1.15l-1.7-2.4H20a1.5 1.5 0 0 0 1.5-1.5V6A1.5 1.5 0 0 0 20 4.5H4Zm.5 2h15v7h-15v-7Z" />
    </Svg>
  );
}

export default Svg;
