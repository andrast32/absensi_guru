import { Search, Trophy } from "lucide-react";

export default function Leaderboard({
  daftarSiswa,
  leaderboard,
  searchSiswaNilai,
  setSearchSiswaNilai,
  rankScope,
  setRankScope,
  onInputNilai,
}) {
  const hasilCariSiswa = daftarSiswa.filter((s) =>
    s.nama_siswa.toLowerCase().includes(searchSiswaNilai.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-11 gap-6">
      <div className="xl:col-span-5 bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-black text-stone-900">
            Beri Nilai Tugas
          </h3>
          <p className="text-xs text-stone-500">
            Klik nama siswa untuk input nilai individu
          </p>
        </div>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-3 text-stone-400"
          />
          <input
            type="text"
            placeholder="Cari nama siswa..."
            value={searchSiswaNilai}
            onChange={(e) => setSearchSiswaNilai(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
          />
        </div>
        <div className="max-h-[420px] overflow-y-auto border border-stone-200/80 rounded-2xl divide-y divide-stone-100">
          {hasilCariSiswa.map((s) => (
            <button
              type="button"
              key={s.id_siswa}
              onClick={() => onInputNilai(s)}
              className="w-full text-left px-4 py-3 text-sm flex items-center justify-between hover:bg-amber-50/50 transition"
            >
              <div>
                <span className="font-bold text-stone-800 block">
                  {s.nama_siswa}
                </span>
                <span className="text-xs text-stone-400 font-mono">
                  {s.nis}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-[#f3e4d7] text-[#3a2214] text-xs font-bold">
                + Nilai
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="xl:col-span-6 bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
              <Trophy size={19} className="text-amber-600" /> Leaderboard Nilai
            </h3>
            <p className="text-xs text-stone-500">
              Gabungan nilai individu & otomatis dari kelompok
            </p>
          </div>
          <div className="flex rounded-xl bg-stone-100 p-1 text-xs font-bold">
            <button
              onClick={() => setRankScope("kelas")}
              className={`px-3 py-1.5 rounded-lg ${
                rankScope === "kelas"
                  ? "bg-white shadow-xs text-stone-900"
                  : "text-stone-500"
              }`}
            >
              Per Kelas
            </button>
            <button
              onClick={() => setRankScope("semua")}
              className={`px-3 py-1.5 rounded-lg ${
                rankScope === "semua"
                  ? "bg-white shadow-xs text-stone-900"
                  : "text-stone-500"
              }`}
            >
              Seluruh Kelas
            </button>
          </div>
        </div>
        <div className="overflow-x-auto border border-stone-200/80 rounded-2xl">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-4 py-3 text-center w-16">Rank</th>
                <th className="px-4 py-3">Nama Siswa</th>
                <th className="px-4 py-3">Kelas</th>
                <th className="px-4 py-3 text-center">Tugas</th>
                <th className="px-4 py-3 text-right">Total Nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {leaderboard.map((row, idx) => (
                <tr
                  key={`${row.id_kelas}-${row.id_siswa}`}
                  className="hover:bg-stone-50"
                >
                  <td className="px-4 py-3 text-center font-bold">
                    {idx === 0
                      ? "🥇"
                      : idx === 1
                      ? "🥈"
                      : idx === 2
                      ? "🥉"
                      : `#${idx + 1}`}
                  </td>
                  <td className="px-4 py-3 font-bold text-stone-800">
                    {row.nama_siswa}
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-500 font-mono">
                    {row.id_kelas}
                  </td>
                  <td className="px-4 py-3 text-center text-xs text-stone-500 tabular-nums">
                    {row.jumlah_tugas}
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
    </div>
  );
}