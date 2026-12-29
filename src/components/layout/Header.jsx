import { Menu, GraduationCap, ChevronsUpDown } from "lucide-react";

export default function Header({
  kelasAktifObj,
  todayStr,
  sesiAktif,
  sesiEndedToday,
  onOpenMobileMenu,
  onOpenKelasPicker,
}) {
  return (
    <header className="bg-[#f5f5f5] px-5 lg:px-9 pt-6 pb-4 flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Buka menu"
          className="lg:hidden mt-1 p-2 rounded-xl bg-white border border-stone-200 text-stone-700"
        >
          <Menu size={18} />
        </button>
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-stone-900">
              Portal Guru
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#21140d] text-amber-300 tracking-wide">
              MODE GURU
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <button
              type="button"
              onClick={onOpenKelasPicker}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white hover:bg-amber-50 border border-stone-200 text-xs font-bold text-stone-800 transition"
            >
              <GraduationCap size={13} className="text-[#92400e]" />
              <span>{kelasAktifObj?.nama_kelas || "Pilih Kelas"}</span>
              <ChevronsUpDown size={12} className="text-stone-400" />
            </button>
            <span className="text-xs text-stone-500">· {todayStr}</span>
          </div>
        </div>
      </div>

      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold shrink-0">
        <span
          className={`w-2 h-2 rounded-full ${
            sesiAktif ? "bg-emerald-500 animate-pulse" : "bg-stone-400"
          }`}
        />
        <span>{sesiAktif ? "LIVE" : sesiEndedToday ? "SELESAI" : "STANDBY"}</span>
      </div>
    </header>
  );
}