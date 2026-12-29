import { QRCodeSVG } from "qrcode.react";
import {
  Smartphone,
  ChevronRight,
  Play,
  RefreshCw,
  Lock,
  LogOut,
  Users,
  FileSpreadsheet,
  ExternalLink,
} from "lucide-react";
import { formatTime, formatJamDisplay } from "../utils/formatters";

export default function Home({
  kelasAktifObj,
  selectedKelas,
  daftarSiswa,
  absenHariIni,
  sesiAktif,
  sesiEndedToday,
  sesiSecondsLeft,
  qrSecondsLeft,
  qrPayload,
  sessionId,
  syncing,
  pendingResetCount,
  onSelectTab,
  onSyncSesiQR,
  onBukaKunciPerangkat,
  onAkhiriKelas,
}) {
  const hadirCount = absenHariIni.filter(
    (a) => String(a.status).toUpperCase() === "HADIR"
  ).length;
  const izinCount = absenHariIni.filter(
    (a) => String(a.status).toUpperCase() === "IZIN"
  ).length;
  const sakitCount = absenHariIni.filter(
    (a) => String(a.status).toUpperCase() === "SAKIT"
  ).length;
  const alfaCount = absenHariIni.filter((a) => {
    const s = String(a.status).toUpperCase();
    return s === "ALFA" || s === "TIDAK HADIR";
  }).length;

  return (
    <div className="space-y-5">
      {pendingResetCount > 0 && (
        <button
          type="button"
          onClick={() => onSelectTab("reset_requests")}
          className="w-full p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex items-center justify-between gap-3 hover:bg-amber-100/70 transition text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/30 text-amber-900 flex items-center justify-center shrink-0">
              <Smartphone size={18} />
            </div>
            <div>
              <p className="text-sm font-black">
                {pendingResetCount} Request Reset Perangkat Menunggu Persetujuan
              </p>
              <p className="text-xs text-amber-800">
                Klik untuk meninjau, menyetujui, atau menolak permintaan siswa.
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="shrink-0 text-amber-800" />
        </button>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-5">
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs p-6">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-stone-100">
              <div>
                <h2 className="text-xl font-black text-stone-900">
                  {kelasAktifObj?.nama_kelas || "Pilih Kelas"}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Guru Pengampu · TA {kelasAktifObj?.tahun_ajaran || "-"}
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#f3e4d7] text-[#3a2214] font-black text-sm flex items-center justify-center shrink-0">
                GR
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 pt-5">
              <div>
                <div className="text-xs text-stone-400 font-medium">
                  Total Siswa
                </div>
                <div className="text-3xl font-black text-stone-900 mt-1 tabular-nums">
                  {daftarSiswa.length}{" "}
                  <span className="text-sm font-semibold text-stone-400">
                    siswa
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-400 font-medium">
                  Sisa Waktu Kelas
                </div>
                <div className="text-3xl font-black text-[#92400e] mt-1 font-mono tabular-nums">
                  {sesiAktif
                    ? formatTime(sesiSecondsLeft)
                    : sesiEndedToday
                    ? "00:00"
                    : "90:00"}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-r from-[#21140d] via-[#3c2113] to-[#6b3818] text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                KONTROL SESI QR
              </div>
              <div className="text-lg font-black mt-1">
                {sesiAktif
                  ? `QR Aktif · Rotasi ${formatTime(qrSecondsLeft)}`
                  : sesiEndedToday
                  ? "Sesi Hari Ini Sudah Berakhir"
                  : "Buka Sesi Absensi QR Kelas"}
              </div>
              <div className="text-xs text-amber-100/75 mt-0.5">
                {sessionId
                  ? `Session: ${sessionId}`
                  : "Tayangkan QR dinamis ke layar proyektor kelas"}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!sesiAktif ? (
                <button
                  onClick={() => onSyncSesiQR(selectedKelas, true)}
                  disabled={!selectedKelas || syncing}
                  className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-[#21140d] text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                >
                  <Play size={15} />{" "}
                  {syncing
                    ? "Membuka..."
                    : sesiEndedToday
                    ? "Buka Ulang"
                    : "Buka Kelas"}
                </button>
              ) : (
                <>
                  <button
                    onClick={() => onSyncSesiQR(selectedKelas, true)}
                    disabled={!selectedKelas || syncing}
                    className="px-3.5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-[#21140d] text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                  >
                    <RefreshCw size={14} /> Reset QR
                  </button>
                  <button
                    onClick={onBukaKunciPerangkat}
                    className="px-3 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <Lock size={14} /> Buka Kunci HP
                  </button>
                  <button
                    onClick={onAkhiriKelas}
                    className="px-3 py-2.5 rounded-2xl bg-rose-500/25 hover:bg-rose-600 text-rose-100 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <LogOut size={14} /> Akhiri
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-stone-900">
                Ringkasan Kehadiran Hari Ini
              </h3>
              <span className="text-xs text-stone-400 tabular-nums">
                {absenHariIni.length} tercatat
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-emerald-50/90 border border-emerald-100 py-4 px-3 text-center">
                <div className="text-2xl font-black text-emerald-700 tabular-nums">
                  {hadirCount}
                </div>
                <div className="text-xs font-semibold text-emerald-700/80 mt-0.5">
                  Hadir
                </div>
              </div>
              <div className="rounded-2xl bg-sky-50/90 border border-sky-100 py-4 px-3 text-center">
                <div className="text-2xl font-black text-sky-700 tabular-nums">
                  {izinCount}
                </div>
                <div className="text-xs font-semibold text-sky-700/80 mt-0.5">
                  Izin
                </div>
              </div>
              <div className="rounded-2xl bg-amber-50/90 border border-amber-100 py-4 px-3 text-center">
                <div className="text-2xl font-black text-amber-700 tabular-nums">
                  {sakitCount}
                </div>
                <div className="text-xs font-semibold text-amber-700/80 mt-0.5">
                  Sakit
                </div>
              </div>
              <div className="rounded-2xl bg-rose-50/90 border border-rose-100 py-4 px-3 text-center">
                <div className="text-2xl font-black text-rose-700 tabular-nums">
                  {alfaCount}
                </div>
                <div className="text-xs font-semibold text-rose-700/80 mt-0.5">
                  Alfa
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 space-y-5">
          <div>
            <h3 className="text-xs font-bold text-stone-700 mb-2.5">
              Menu Utama
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onSelectTab("kelompok")}
                className="bg-white hover:bg-amber-50/50 rounded-2xl border border-stone-200/90 p-4 text-left flex items-center gap-3 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-[#f3e4d7] text-[#3a2214] flex items-center justify-center shrink-0">
                  <Users size={18} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-stone-900 truncate">
                    Kelompok
                  </div>
                  <div className="text-[11px] text-stone-400 truncate">
                    Spinner & nilai
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab("rekap")}
                className="bg-white hover:bg-amber-50/50 rounded-2xl border border-stone-200/90 p-4 text-left flex items-center gap-3 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-[#f3e4d7] text-[#3a2214] flex items-center justify-center shrink-0">
                  <FileSpreadsheet size={18} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-stone-900 truncate">
                    Rekap Excel
                  </div>
                  <div className="text-[11px] text-stone-400 truncate">
                    Export laporan
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs p-5 flex flex-col items-center text-center">
            <div className="w-full flex items-center justify-between mb-3">
              <span className="text-xs font-black text-stone-900">
                QR Code Absensi
              </span>
              <span className="text-[11px] font-mono text-stone-400">
                {sesiAktif ? `Rotasi ${formatTime(qrSecondsLeft)}` : "Nonaktif"}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-stone-50 border border-dashed border-stone-300 w-full flex items-center justify-center min-h-[216px]">
              {!sesiAktif ? (
                <div className="text-stone-400 text-xs font-medium py-8">
                  {sesiEndedToday
                    ? "Sesi berakhir. Klik Buka Ulang."
                    : "Klik Buka Kelas untuk memunculkan QR."}
                </div>
              ) : qrPayload && !syncing ? (
                <div className="p-2.5 bg-white rounded-xl shadow-xs">
                  <QRCodeSVG value={qrPayload} size={184} level="M" />
                </div>
              ) : (
                <span className="text-xs font-semibold text-stone-500 animate-pulse">
                  Menyiapkan QR...
                </span>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black text-stone-900">
                Aktivitas Terbaru
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab("rekap")}
                className="text-xs font-bold text-[#92400e] hover:underline"
              >
                Lihat Semua
              </button>
            </div>
            {absenHariIni.length === 0 ? (
              <div className="border border-dashed border-stone-200 rounded-2xl py-8 text-center text-xs text-stone-400">
                Belum ada kehadiran masuk hari ini.
              </div>
            ) : (
              <div className="divide-y divide-stone-100 max-h-60 overflow-y-auto">
                {absenHariIni
                  .slice()
                  .reverse()
                  .slice(0, 6)
                  .map((row, i) => (
                    <div
                      key={row.id_absen || `${row.id_siswa}-${i}`}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-stone-900 truncate">
                          {row.nama_siswa}
                        </div>
                        <div className="text-[11px] text-stone-400 font-mono">
                          {formatJamDisplay(row.jam)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                          {row.status}
                        </span>
                        {row.foto_url && (
                          <a
                            href={row.foto_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#92400e] hover:underline inline-flex items-center gap-0.5 font-semibold"
                          >
                            Foto <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}