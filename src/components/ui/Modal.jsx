import { X } from "lucide-react";

export default function Modal({
  open,
  title,
  subtitle,
  onClose,
  maxWidth = "max-w-lg",
  children,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${maxWidth} bg-white rounded-3xl border border-stone-200 shadow-2xl overflow-hidden z-10`}
      >
        <div className="px-6 py-5 bg-gradient-to-r from-[#21140d] via-[#382114] to-[#5a3219] text-white flex items-center justify-between gap-3">
          <div>
            {subtitle && (
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                {subtitle}
              </div>
            )}
            <h3 className="text-lg font-black mt-0.5">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-100 transition"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}