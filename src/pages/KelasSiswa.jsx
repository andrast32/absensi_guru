import { Plus, Pencil, Trash2, Download, Upload } from "lucide-react";

export default function KelasSiswa({
  daftarKelas,
  selectedKelas,
  setSelectedKelas,
  kelasAktifObj,
  daftarSiswa,
  newKelasNama,
  setNewKelasNama,
  newTahunAjaran,
  setNewTahunAjaran,
  newNis,
  setNewNis,
  newNamaSiswa,
  setNewNamaSiswa,
  onAddKelas,
  onEditKelas,
  onDeleteKelas,
  onDownloadTemplate,
  onImportExcel,
  onAddSiswa,
  onEditSiswa,
  onDeleteSiswa,
}) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-5 space-y-5">
        <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
          <h3 className="text-base font-black text-stone-900 mb-4">
            Tambah Kelas Baru
          </h3>
          <form onSubmit={onAddKelas} className="space-y-3">
            <input
              type="text"
              placeholder="Nama Kelas (contoh: Kelas 8A)"
              value={newKelasNama}
              onChange={(e) => setNewKelasNama(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
            />
            <input
              type="text"
              value={newTahunAjaran}
              onChange={(e) => setNewTahunAjaran(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-2xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-sm font-bold flex items-center justify-center gap-1.5"
            >
              <Plus size={16} /> Simpan Kelas
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
          <h3 className="text-base font-black text-stone-900 mb-3">
            Daftar Kelas ({daftarKelas.length})
          </h3>
          <div className="divide-y divide-stone-100">
            {daftarKelas.map((k) => {
              const active = String(k.id_kelas) === String(selectedKelas);
              return (
                <div
                  key={k.id_kelas}
                  className="py-3 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedKelas(String(k.id_kelas))}
                    className="text-left min-w-0"
                  >
                    <span
                      className={`text-sm font-bold block truncate ${
                        active ? "text-[#92400e]" : "text-stone-800"
                      }`}
                    >
                      {k.nama_kelas}
                    </span>
                    <span className="text-[11px] text-stone-400 font-mono">
                      ID: {k.id_kelas} · {k.tahun_ajaran}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onEditKelas(k)}
                      className="p-2 rounded-xl text-stone-600 hover:bg-amber-50"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => onDeleteKelas(k)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="xl:col-span-7 bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
        <h3 className="text-base font-black text-stone-900 mb-4">
          Daftar Siswa · {kelasAktifObj?.nama_kelas || "-"} ({daftarSiswa.length})
        </h3>
        {selectedKelas && (
          <>
            <div className="flex flex-wrap items-center gap-2 mb-4 p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80">
              <span className="text-xs font-semibold text-stone-600 mr-auto">
                Import Excel:
              </span>
              <button
                type="button"
                onClick={onDownloadTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold hover:bg-stone-100"
              >
                <Download size={14} /> Template
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                <Upload size={14} /> Upload Excel
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={onImportExcel}
                  className="hidden"
                />
              </label>
            </div>

            <form
              onSubmit={onAddSiswa}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-4"
            >
              <input
                type="text"
                placeholder="NIS"
                value={newNis}
                onChange={(e) => setNewNis(e.target.value)}
                required
                className="sm:col-span-3 px-3.5 py-2.5 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
              />
              <input
                type="text"
                placeholder="Nama Lengkap Siswa"
                value={newNamaSiswa}
                onChange={(e) => setNewNamaSiswa(e.target.value)}
                required
                className="sm:col-span-6 px-3.5 py-2.5 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
              />
              <button
                type="submit"
                className="sm:col-span-3 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
              >
                + Tambah
              </button>
            </form>

            <div className="overflow-x-auto border border-stone-200/80 rounded-2xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-[11px] uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">NIS</th>
                    <th className="px-4 py-3">Nama Siswa</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {daftarSiswa.map((s) => (
                    <tr key={s.id_siswa} className="hover:bg-stone-50">
                      <td className="px-4 py-2.5 font-mono text-xs text-stone-400">
                        {s.id_siswa}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs">{s.nis}</td>
                      <td className="px-4 py-2.5 font-bold text-stone-800">
                        {s.nama_siswa}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => onEditSiswa(s)}
                            className="p-1.5 rounded-lg text-stone-600 hover:bg-amber-50"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => onDeleteSiswa(s)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}