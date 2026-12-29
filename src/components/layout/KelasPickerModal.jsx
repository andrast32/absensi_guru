import { Search, GraduationCap, Check } from "lucide-react";
import Modal from "../ui/Modal";

export default function KelasPickerModal({
    open,
    kelasSearch,
    setKelasSearch,
    filteredKelas,
    selectedKelas,
    onPickKelas,
    onClose,
}) {
    return (
        <Modal
            open={open}
            title="Pilih Kelas Aktif"
            subtitle="Manajemen Kelas"
            onClose={onClose}
        >
            <div className="space-y-4">
                <div className="relative">
                    <Search
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
                    />
                    <input
                        type="text"
                        placeholder="Cari nama kelas atau tahun ajaran..."
                        value={kelasSearch}
                        onChange={(e) => setKelasSearch(e.target.value)}
                        autoFocus
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
                    />
                </div>

                <div className="max-h-72 overflow-y-auto space-y-2">
                    {filteredKelas.length === 0 ? (
                        <div className="py-10 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
                            Kelas tidak ditemukan.
                        </div>
                    ) : (
                        filteredKelas.map((k) => {
                            const isSelected =
                                String(k.id_kelas) === String(selectedKelas);
                            return (
                                <button
                                    key={k.id_kelas}
                                    type="button"
                                    onClick={() => onPickKelas(k.id_kelas)}
                                    className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition ${
                                        isSelected
                                            ? "bg-amber-50 border-amber-400 text-[#21140d]"
                                            : "bg-white border-stone-200 hover:bg-stone-50 text-stone-800"
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div
                                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                                isSelected
                                                    ? "bg-[#21140d] text-amber-300"
                                                    : "bg-[#f3e4d7] text-[#3a2214]"
                                            }`}
                                        >
                                            <GraduationCap size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-black truncate">
                                                {k.nama_kelas}
                                            </div>
                                            <div className="text-[11px] text-stone-500 font-mono truncate">
                                                TA {k.tahun_ajaran} ·{" "}
                                                {k.id_kelas}
                                            </div>
                                        </div>
                                    </div>
                                    {isSelected && (
                                        <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                            <Check size={14} />
                                        </span>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            </div>
        </Modal>
    );
}
