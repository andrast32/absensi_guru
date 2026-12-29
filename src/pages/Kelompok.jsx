import {
    Users,
    Shuffle,
    RotateCcw,
    Lock,
    FolderOpen,
    Trash2,
    ChevronRight,
    ArrowLeft,
    Trophy,
} from "lucide-react";
import { WHEEL_COLORS } from "../lib/constants";
import { describeSlice, parseTugasAndKelompok } from "../utils/formatters";

export default function Kelompok({
    daftarSiswa,
    siswaById,
    wheelAngle,
    isSpinning,
    ukuranKelompok,
    namaTugasKelompok,
    kelompokDraft,
    setKelompokDraft,
    daftarTugasMenu,
    selectedTugasMenu,
    setSelectedTugasMenu,
    kelompokBelumDinilai,
    leaderboardKelompok,
    onTanyaUkuranKelompok,
    onSpinAll,
    onLockAndSaveKelompok,
    onDeleteTugasKelompok,
    onInputNilaiKelompok,
}) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-5 bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col items-center">
                    <h3 className="text-base font-black text-stone-900">
                        Spinner Kelompok Otomatis
                    </h3>
                    <p className="text-xs text-stone-500 mt-1 mb-4 text-center">
                        1x putar membagi {daftarSiswa.length} siswa secara
                        merata
                    </p>

                    <div className="relative w-72 h-72 flex items-center justify-center">
                        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[24px] border-t-[#21140d]" />
                        <svg
                            viewBox="0 0 300 300"
                            className="w-full h-full rounded-full shadow-md border-4 border-white"
                            style={{
                                transform: `rotate(${wheelAngle}deg)`,
                                transition: isSpinning
                                    ? "transform 2.8s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
                                    : "none",
                            }}
                        >
                            {daftarSiswa.length > 0 ? (
                                daftarSiswa.map((s, idx) => {
                                    const n = daftarSiswa.length;
                                    if (n === 1) {
                                        return (
                                            <g key={s.id_siswa}>
                                                <circle
                                                    cx="150"
                                                    cy="150"
                                                    r="150"
                                                    fill={WHEEL_COLORS[0]}
                                                />
                                                <text
                                                    x="150"
                                                    y="90"
                                                    textAnchor="middle"
                                                    fill="#fff"
                                                    fontSize="14"
                                                    fontWeight="bold"
                                                >
                                                    {s.nama_siswa.split(" ")[0]}
                                                </text>
                                            </g>
                                        );
                                    }
                                    const startDeg = (idx * 360) / n;
                                    const endDeg = ((idx + 1) * 360) / n;
                                    return (
                                        <g key={s.id_siswa}>
                                            <path
                                                d={describeSlice(
                                                    150,
                                                    150,
                                                    150,
                                                    startDeg,
                                                    endDeg,
                                                )}
                                                fill={
                                                    WHEEL_COLORS[
                                                        idx %
                                                            WHEEL_COLORS.length
                                                    ]
                                                }
                                                stroke="#fff"
                                                strokeWidth="1.5"
                                            />
                                            <text
                                                x="150"
                                                y="52"
                                                textAnchor="middle"
                                                fill="#fff"
                                                fontSize={n > 18 ? "8" : "10.5"}
                                                fontWeight="bold"
                                                transform={`rotate(${(startDeg + endDeg) / 2} 150 150)`}
                                            >
                                                {s.nama_siswa.length > 11
                                                    ? `${s.nama_siswa.slice(0, 11)}…`
                                                    : s.nama_siswa}
                                            </text>
                                        </g>
                                    );
                                })
                            ) : (
                                <g>
                                    <circle
                                        cx="150"
                                        cy="150"
                                        r="150"
                                        fill="#e5e7eb"
                                    />
                                    <text
                                        x="150"
                                        y="154"
                                        textAnchor="middle"
                                        fill="#6b7280"
                                        fontSize="14"
                                        fontWeight="bold"
                                    >
                                        Belum ada siswa
                                    </text>
                                </g>
                            )}
                            <circle
                                cx="150"
                                cy="150"
                                r="22"
                                fill="#21140d"
                                stroke="#f2dcc6"
                                strokeWidth="3"
                            />
                        </svg>
                    </div>

                    <div className="mt-5 w-full space-y-2.5">
                        {!ukuranKelompok || !namaTugasKelompok ? (
                            <button
                                onClick={onTanyaUkuranKelompok}
                                disabled={daftarSiswa.length < 2}
                                className="w-full py-3 rounded-2xl bg-[#21140d] hover:bg-[#342117] disabled:opacity-40 text-amber-200 font-bold text-sm flex items-center justify-center gap-2"
                            >
                                <Users size={18} /> Buat Kelompok Baru
                            </button>
                        ) : (
                            <>
                                <div className="px-3.5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <span className="block font-bold truncate">
                                            {namaTugasKelompok}
                                        </span>
                                        <span className="text-[11px] text-amber-800/80">
                                            Target: {ukuranKelompok}{" "}
                                            orang/kelompok
                                        </span>
                                    </div>
                                    <button
                                        onClick={onTanyaUkuranKelompok}
                                        className="text-[#92400e] hover:underline font-bold shrink-0"
                                    >
                                        Ubah
                                    </button>
                                </div>
                                <button
                                    onClick={onSpinAll}
                                    disabled={isSpinning}
                                    className="w-full py-3 rounded-2xl bg-[#21140d] hover:bg-[#342117] disabled:opacity-40 text-white font-bold text-sm flex items-center justify-center gap-2"
                                >
                                    {kelompokDraft.length > 0 ? (
                                        <RotateCcw size={18} />
                                    ) : (
                                        <Shuffle size={18} />
                                    )}
                                    {isSpinning
                                        ? "Memutar..."
                                        : kelompokDraft.length > 0
                                          ? "Ulangi Spin"
                                          : "Putar Spinner"}
                                </button>
                            </>
                        )}
                        {kelompokDraft.length > 0 && (
                            <button
                                onClick={onLockAndSaveKelompok}
                                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2"
                            >
                                <Lock size={16} /> Kunci & Simpan Kelompok Baru
                            </button>
                        )}
                    </div>
                </div>

                <div className="xl:col-span-7 space-y-5">
                    {kelompokDraft.length > 0 && (
                        <div className="bg-amber-50 p-5 rounded-3xl border-2 border-amber-300">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-base font-black text-amber-950">
                                    Draft Kelompok Baru ({kelompokDraft.length})
                                </h3>
                                <button
                                    onClick={() => setKelompokDraft([])}
                                    className="text-xs font-bold text-rose-600 hover:underline"
                                >
                                    Batal
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {kelompokDraft.map((k, gIdx) => (
                                    <div
                                        key={gIdx}
                                        className="p-3.5 rounded-2xl border border-amber-200 bg-white"
                                    >
                                        <h4 className="font-bold text-stone-900 text-sm mb-2">
                                            {
                                                parseTugasAndKelompok(
                                                    k.nama_kelompok,
                                                ).kelompok
                                            }
                                        </h4>
                                        <ul className="space-y-1">
                                            {k.anggota_ids.map((id) => (
                                                <li
                                                    key={id}
                                                    className="text-xs bg-amber-50/70 px-2.5 py-1 rounded-lg border border-amber-100 font-medium text-stone-700"
                                                >
                                                    {siswaById[String(id)]
                                                        ?.nama_siswa ||
                                                        `ID ${id}`}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
                        {!selectedTugasMenu ? (
                            <>
                                <h3 className="text-base font-black text-stone-900 mb-1">
                                    Menu Tugas Kelompok (
                                    {daftarTugasMenu.length})
                                </h3>
                                <p className="text-xs text-stone-500 mb-4">
                                    Pilih tugas untuk menilai kelompok yang
                                    tersisa.
                                </p>
                                {daftarTugasMenu.length === 0 ? (
                                    <div className="text-center py-12 text-stone-400 text-sm border border-dashed border-stone-200 rounded-2xl">
                                        Belum ada tugas kelompok tersimpan.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                        {daftarTugasMenu.map((t) => (
                                            <div
                                                key={t.nama_tugas}
                                                onClick={() =>
                                                    setSelectedTugasMenu(
                                                        t.nama_tugas,
                                                    )
                                                }
                                                className="cursor-pointer p-4 rounded-2xl border border-stone-200 bg-stone-50/70 hover:bg-amber-50/60 hover:border-amber-300 flex items-center justify-between gap-2 transition"
                                            >
                                                <div className="flex items-start gap-3 min-w-0">
                                                    <div className="w-10 h-10 rounded-xl bg-[#f3e4d7] text-[#3a2214] flex items-center justify-center shrink-0">
                                                        <FolderOpen size={18} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="font-bold text-stone-900 text-sm truncate">
                                                            {t.nama_tugas}
                                                        </h4>
                                                        <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
                                                            {t.jumlah_kelompok}{" "}
                                                            kelompok ·{" "}
                                                            {t.sudah_dinilai}/
                                                            {t.jumlah_kelompok}{" "}
                                                            dinilai
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={(e) =>
                                                            onDeleteTugasKelompok(
                                                                t.nama_tugas,
                                                                e,
                                                            )
                                                        }
                                                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                    <ChevronRight
                                                        size={18}
                                                        className="text-stone-400"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <>
                                <div className="flex items-center justify-between gap-2 mb-4">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedTugasMenu(null)
                                            }
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold shrink-0"
                                        >
                                            <ArrowLeft size={14} /> Kembali
                                        </button>
                                        <h3 className="text-base font-black text-stone-900 truncate">
                                            {selectedTugasMenu}
                                        </h3>
                                    </div>
                                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 tabular-nums">
                                        Sisa: {kelompokBelumDinilai.length}
                                    </span>
                                </div>
                                {kelompokBelumDinilai.length === 0 ? (
                                    <div className="text-center py-10 text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-2xl text-sm font-bold">
                                        Semua kelompok pada tugas ini sudah
                                        dinilai.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {kelompokBelumDinilai.map((k) => {
                                            const info = parseTugasAndKelompok(
                                                k.nama_kelompok,
                                            );
                                            return (
                                                <div
                                                    key={k.id_kelompok}
                                                    className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 flex flex-col justify-between"
                                                >
                                                    <div>
                                                        <div className="flex items-start justify-between gap-2 mb-2">
                                                            <h4 className="font-bold text-stone-900 text-sm">
                                                                {info.kelompok}
                                                            </h4>
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-200 text-stone-700">
                                                                Belum Dinilai
                                                            </span>
                                                        </div>
                                                        <ul className="space-y-1 mb-3">
                                                            {k.anggota_ids.map(
                                                                (id) => (
                                                                    <li
                                                                        key={id}
                                                                        className="text-xs bg-white px-2.5 py-1.5 rounded-xl border border-stone-200/80 font-medium text-stone-700"
                                                                    >
                                                                        {siswaById[
                                                                            String(
                                                                                id,
                                                                            )
                                                                        ]
                                                                            ?.nama_siswa ||
                                                                            `ID ${id}`}
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ul>
                                                    </div>
                                                    <button
                                                        onClick={() =>
                                                            onInputNilaiKelompok(
                                                                k,
                                                            )
                                                        }
                                                        className="w-full py-2 rounded-xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-xs font-bold"
                                                    >
                                                        + Beri Nilai Kelompok
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {selectedTugasMenu && (
                <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
                    <h3 className="text-base font-black text-stone-900 flex items-center gap-2 mb-4">
                        <Trophy size={19} className="text-amber-600" />{" "}
                        Leaderboard · {selectedTugasMenu}
                    </h3>
                    <div className="overflow-x-auto border border-stone-200/80 rounded-2xl">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                                <tr>
                                    <th className="px-4 py-3 text-center w-16">
                                        Rank
                                    </th>
                                    <th className="px-4 py-3">Nama Kelompok</th>
                                    <th className="px-4 py-3 text-center">
                                        Penilaian
                                    </th>
                                    <th className="px-4 py-3 text-right">
                                        Total Nilai
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {leaderboardKelompok.map((row, idx) => (
                                    <tr key={row.id_kelompok}>
                                        <td className="px-4 py-3 text-center font-bold">
                                            {idx === 0 && row.total_nilai > 0
                                                ? "🥇"
                                                : idx === 1 &&
                                                    row.total_nilai > 0
                                                  ? "🥈"
                                                  : idx === 2 &&
                                                      row.total_nilai > 0
                                                    ? "🥉"
                                                    : `#${idx + 1}`}
                                        </td>
                                        <td className="px-4 py-3 font-bold text-stone-800">
                                            {row.nama_kelompok}
                                        </td>
                                        <td className="px-4 py-3 text-center text-xs text-stone-500 tabular-nums">
                                            {row.jumlah_penilaian}
                                        </td>
                                        <td className="px-4 py-3 text-right font-black text-[#92400e] tabular-nums">
                                            {row.total_nilai}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
