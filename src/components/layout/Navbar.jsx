import { Menu, GraduationCap, LogOut } from "lucide-react";

export default function Navbar({
  kelasAktifObj,
  onOpenMobileMenu,
  onOpenKelasPicker,
  onLogout,
}) {
  return (
    <nav className="lg:hidden sticky top-0 z-40 bg-[#21140d] text-stone-100 px-4 py-3 flex items-center justify-between gap-2 shadow-sm">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu"
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200"
        >
          <Menu size={18} />
        </button>
        <button
          type="button"
          onClick={onOpenKelasPicker}
          className="flex items-center gap-1.5 text-left min-w-0"
        >
          <GraduationCap size={18} className="text-amber-300 shrink-0" />
          <span className="text-sm font-black truncate">
            {kelasAktifObj?.nama_kelas || "Pilih Kelas"}
          </span>
        </button>
      </div>
      <button
        type="button"
        onClick={onLogout}
        aria-label="Keluar"
        className="p-2 rounded-xl text-rose-300 hover:bg-rose-500/20"
      >
        <LogOut size={16} />
      </button>
    </nav>
  );
}