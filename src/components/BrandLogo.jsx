/**
 * الشعار الرسمي الأصلي — يُستخدم كما هو دون إعادة رسم أو تعديل.
 * الملف الفعلي: public/assets/logo .jpg.jpeg (اسمه يتضمن مسافة، ومحتواه PNG).
 */
export const LOGO_SRC = `${import.meta.env.BASE_URL}assets/logo .jpg.jpeg`;

export default function BrandLogo({ className = '', ...props }) {
  return (
    <div className={`brand-logo ${className}`.trim()} {...props}>
      <img
        src={LOGO_SRC}
        alt="شعار فريق MedInvovision"
        width="2799"
        height="850"
        draggable="false"
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}
