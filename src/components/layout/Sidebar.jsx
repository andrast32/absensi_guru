import { GraduationCap, X, ChevronsUpDown, LogOut } from "lucide-react";
import { NAV_ITEMS } from "../../lib/constants";

export default function Sidebar({
    isMobile = false,
    activeTab,
    kelasAktifObj,
    daftarKelasLength,
    sesiAktif,
    pendingResetCount,
    currentUser,
    onSelectTab,
    onOpenKelasPicker,
    onCloseMobile,
    onLogout,
}) {
    const guruName =
        currentUser?.user_metadata?.full_name ||
        currentUser?.email?.split("@")[0] ||
        "Panel Pengajar";
    const guruInitial = guruName.slice(0, 2).toUpperCase();

    return (
        <div className="flex flex-col h-full bg-[#21140d] text-stone-100 select-none">
            <div className="px-5 pt-6 pb-5 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#f2dcc6] text-[#2b170d] flex items-center justify-center shrink-0 shadow-inner">
                        <GraduationCap size={22} strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <span className="font-black text-base tracking-tight text-white truncate">
                                Portal Guru
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-400 text-[#21140d] tracking-wider">
                                GURU
                            </span>
                        </div>
                        <p className="text-[11px] text-amber-200/70 truncate">
                            Kontrol Kelas & Akademik
                        </p>
                    </div>
                </div>
                {isMobile && (
                    <button
                        onClick={onCloseMobile}
                        aria-label="Tutup menu"
                        className="p-1.5 rounded-xl text-stone-300 hover:bg-white/10"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            {activeTab !== "settings" && (
                <div className="px-4 pb-3">
                    <button
                        type="button"
                        onClick={onOpenKelasPicker}
                        className="w-full px-3.5 py-3 rounded-2xl bg-gradient-to-br from-[#382318] to-[#2c1b12] hover:from-[#442c1f] hover:to-[#342016] border border-amber-300/25 text-left flex items-center justify-between gap-2.5 transition group shadow-xs"
                    >
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="text-[9px] font-extrabold uppercase tracking-widest text-amber-300/90">
                                    Kelas Aktif
                                </span>
                                {sesiAktif && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                )}
                            </div>
                            <div className="text-sm font-black text-white truncate mt-0.5">
                                {kelasAktifObj?.nama_kelas || "Pilih Kelas"}
                            </div>
                            <div className="text-[10px] text-amber-200/65 truncate">
                                {kelasAktifObj
                                    ? `TA ${kelasAktifObj.tahun_ajaran} · ${daftarKelasLength} kelas`
                                    : "Klik untuk memilih"}
                            </div>
                        </div>
                        <div className="w-8 h-8 rounded-xl bg-white/10 group-hover:bg-amber-400/20 text-amber-200 flex items-center justify-center shrink-0 transition">
                            <ChevronsUpDown size={15} />
                        </div>
                    </button>
                </div>
            )}

            <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto sidebar-scroll">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.key;
                    const isReq = item.key === "reset_requests";
                    return (
                        <button
                            key={item.key}
                            onClick={() => onSelectTab(item.key)}
                            className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition ${
                                active
                                    ? "bg-[#f2dcc6] text-[#21140d] font-bold shadow-sm"
                                    : "text-stone-300 hover:bg-white/[0.06] hover:text-white"
                            }`}
                        >
                            <span className="flex items-center gap-3 min-w-0">
                                <Icon
                                    size={18}
                                    className={
                                        active
                                            ? "text-[#21140d]"
                                            : "text-amber-200/75"
                                    }
                                />
                                <span className="truncate">{item.label}</span>
                            </span>
                            {isReq && pendingResetCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black shrink-0 animate-pulse">
                                    {pendingResetCount}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            <div className="p-3.5 border-t border-white/10 space-y-2">
                <div className="px-3 py-2.5 rounded-2xl bg-[#2f1d14] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-amber-400 text-[#21140d] font-black text-xs flex items-center justify-center shrink-0">
                            {guruInitial}
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                                {guruName}
                            </div>
                            <div className="text-[10px] text-amber-200/70 truncate">
                                {currentUser?.email ||
                                    kelasAktifObj?.nama_kelas ||
                                    "Pilih kelas"}
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onLogout}
                        title="Keluar"
                        aria-label="Keluar"
                        className="p-2 rounded-xl text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition"
                    >
                        <LogOut size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}