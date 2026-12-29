import { Download, Save, Lock } from "lucide-react";
import {
  normalizeDateKey,
  formatTanggalDisplay,
  formatJamDisplay,
} from "../utils/formatters";

export default function Riwayat({
  selectedKelas,
  kelasAktifObj,
  rekapBulan,
  setRekapBulan,
  rekapSemester,
  setRekapSemester,
  rekapTahun,
  setRekapTahun,
  filterTanggal,
  setFilterTanggal,
  rekapData,
  pendingStatusChanges,
  setPendingStatusChanges,
  lockedAbsenKeys,
  savingStatus,
  onDownloadRekapNilai,
  onDownloadBulan,
  onDownloadSemester,
  onDraftStatusChange,
  onSaveAllStatusChanges,
}) {
  const pendingCount = Object.keys(pendingStatusChanges).length;

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-black text-stone-900">
              Download Rekap Excel (.xlsx)
            </h3>
            <p className="text-xs text-stone-500">
              Format bersih: No, NIS, Nama Lengkap, Kelas, Tanggal, Status
              Kehadiran
            </p>
          </div>
          <button
            onClick={onDownloadRekapNilai}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-xs font-bold shrink-0"
          >
            <Download size={14} /> Download Rekap Nilai
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row gap-2.5 items-end">
            <div className="w-full">
              <label className="text-xs font-bold text-stone-700">
                Pilih Bulan
              </label>
              <input
                type="month"
                value={rekapBulan}
                onChange={(e) => setRekapBulan(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
              />
            </div>
            <button
              onClick={onDownloadBulan}
              className="w-full sm:w-auto whitespace-nowrap px-4 py-2.5 rounded-xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-xs font-bold"
            >
              Download Bulan
            </button>
          </div>
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row gap-2.5 items-end">
            <div className="w-full">
              <label className="text-xs font-bold text-stone-700">
                Semester
              </label>
              <select
                value={rekapSemester}
                onChange={(e) => setRekapSemester(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
              >
                <option value="ganjil">Ganjil (Jul - Des)</option>
                <option value="genap">Genap (Jan - Jun)</option>
              </select>
            </div>
            <div className="w-full sm:w-28">
              <label className="text-xs font-bold text-stone-700">Tahun</label>
              <input
                type="number"
                value={rekapTahun}
                onChange={(e) => setRekapTahun(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-sm"
              />
            </div>
            <button
              onClick={onDownloadSemester}
              className="w-full sm:w-auto whitespace-nowrap px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              Download Semester
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-black text-stone-900">
              Riwayat Absensi · {kelasAktifObj?.nama_kelas || ""}
            </h3>
            <p className="text-xs text-stone-500">
              Ubah status lalu klik <strong>Simpan Perubahan</strong>. Setelah
              disimpan otomatis terkunci.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pendingCount > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setPendingStatusChanges({})}
                  disabled={savingStatus}
                  className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={onSaveAllStatusChanges}
                  disabled={savingStatus}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold"
                >
                  <Save size={14} />{" "}
                  {savingStatus
                    ? "Menyimpan..."
                    : `Simpan Perubahan (${pendingCount})`}
                </button>
              </>
            )}
            <input
              type="date"
              value={filterTanggal}
              onChange={(e) => setFilterTanggal(e.target.value)}
              className="px-3 py-2 rounded-xl border border-stone-200 bg-stone-50 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-stone-200/80 rounded-2xl">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-4 py-3 whitespace-nowrap">Tanggal</th>
                <th className="px-4 py-3 whitespace-nowrap">Jam</th>
                <th className="px-4 py-3">Nama Siswa</th>
                <th className="px-4 py-3 whitespace-nowrap">Status Kehadiran</th>
                <th className="px-4 py-3 text-center whitespace-nowrap">
                  Bukti Foto
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rekapData.length > 0 ? (
                rekapData.map((r, i) => {
                  const origStatus = String(r.status || "HADIR").toUpperCase();
                  const rowTgl = normalizeDateKey(r.tanggal, filterTanggal);
                  const changeKey = `${String(r.id_siswa)}__${rowTgl}`;
                  const lockKey = `${selectedKelas}__${String(
                    r.id_siswa
                  )}__${rowTgl}`;
                  const isLocked =
                    origStatus === "HADIR" || lockedAbsenKeys.includes(lockKey);
                  const isChanged = Boolean(pendingStatusChanges[changeKey]);
                  const displayStatus = isChanged
                    ? pendingStatusChanges[changeKey].status
                    : origStatus;

                  return (
                    <tr
                      key={r.id_absen || `${changeKey}-${i}`}
                      className={
                        isChanged ? "bg-amber-50/90" : "hover:bg-stone-50/80"
                      }
                    >
                      <td className="px-4 py-3 text-xs text-stone-600 tabular-nums whitespace-nowrap">
                        {formatTanggalDisplay(r.tanggal, filterTanggal)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-stone-500 tabular-nums whitespace-nowrap">
                        {formatJamDisplay(r.jam)}
                      </td>
                      <td className="px-4 py-3 font-bold text-stone-800">
                        {r.nama_siswa}
                        {isChanged && (
                          <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-950">
                            Draft
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {isLocked ? (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                              origStatus === "HADIR"
                                ? "bg-emerald-100 text-emerald-800"
                                : origStatus === "TIDAK HADIR" ||
                                  origStatus === "ALFA"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            <Lock size={12} /> {origStatus}
                          </span>
                        ) : (
                          <select
                            value={displayStatus}
                            onChange={(e) =>
                              onDraftStatusChange(r, e.target.value)
                            }
                            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold outline-none ${
                              isChanged
                                ? "border-amber-400 bg-white text-amber-900 ring-2 ring-amber-200"
                                : "border-stone-200 bg-white text-stone-700"
                            }`}
                          >
                            {origStatus === "TIDAK HADIR" && (
                              <option value="TIDAK HADIR" disabled>
                                TIDAK HADIR (Pilih status)
                              </option>
                            )}
                            <option value="ALFA">ALFA</option>
                            <option value="IZIN">IZIN</option>
                            <option value="SAKIT">SAKIT</option>
                            <option value="HADIR">HADIR</option>
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        {r.foto_url ? (
                          <a
                            href={r.foto_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[#92400e] font-bold hover:underline"
                          >
                            Buka Foto
                          </a>
                        ) : (
                          <span className="text-xs text-stone-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-12 text-center text-stone-400"
                  >
                    Tidak ada data absensi pada tanggal tersebut.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}