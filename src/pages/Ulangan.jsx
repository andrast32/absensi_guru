import { useState, useEffect, useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import {
  Plus,
  Download,
  Upload,
  QrCode,
  Play,
  Square,
  Trash2,
  ClipboardCheck,
  Save,
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  RefreshCw,
  Clock,
  Infinity as InfinityIcon,
  Globe,
  Image as ImageIcon,
  Pencil,
  RotateCcw,
} from "lucide-react";
import {
  getUlangan,
  createUlangan,
  setStatusUlangan,
  deleteUlangan,
  getSoalUlangan,
  addSoal,
  updateSoal,
  deleteSoal,
  resetSoalUlangan,
  importSoalBulk,
  uploadSoalMedia,
  removeSoalMedia,
  getHasilUlangan,
  saveNilaiEssay,
} from "../services/ulanganService";

export default function UlanganTab({ selectedKelas, kelasAktifObj, todayStr }) {
  const [daftarUlangan, setDaftarUlangan] = useState([]);
  const [loading, setLoading] = useState(false);

  const [activeUlangan, setActiveUlangan] = useState(null);
  const [subTab, setSubTab] = useState("soal");

  const [soalList, setSoalList] = useState([]);
  const [hasilList, setHasilList] = useState([]);
  const [filterHasilKelas, setFilterHasilKelas] = useState("ALL");

  const [selectedHasil, setSelectedHasil] = useState(null);
  const [draftEssayScores, setDraftEssayScores] = useState({});
  const [savingNilai, setSavingNilai] = useState(false);

  useEffect(() => {
    setActiveUlangan(null);
    loadUlangan();
  }, [selectedKelas]);

  async function loadUlangan() {
    setLoading(true);
    try {
      const data = await getUlangan();
      setDaftarUlangan(Array.isArray(data) ? data : []);
    } catch {
      setDaftarUlangan([]);
    } finally {
      setLoading(false);
    }
  }

  async function openUlangan(u, initialSubTab = "soal") {
    setActiveUlangan(u);
    setSubTab(initialSubTab);
    setSelectedHasil(null);
    setDraftEssayScores({});
    setFilterHasilKelas("ALL");
    await Promise.all([loadSoal(u.id_ulangan), loadHasil(u.id_ulangan)]);
  }

  async function loadSoal(idUlangan) {
    try {
      const data = await getSoalUlangan(idUlangan);
      setSoalList(Array.isArray(data) ? data : []);
    } catch {
      setSoalList([]);
    }
  }

  async function loadHasil(idUlangan) {
    try {
      const data = await getHasilUlangan(idUlangan);
      setHasilList(Array.isArray(data) ? data : []);
    } catch {
      setHasilList([]);
    }
  }

  async function handleCreateUlangan() {
    const { value: form } = await Swal.fire({
      title: "Buat Ulangan Harian Baru",
      html: `
        <div class="text-left space-y-3 mt-2">
          <div>
            <label class="text-xs font-semibold text-slate-600">Judul Ulangan</label>
            <input id="swal-uh-judul" class="swal2-input !m-0 !mt-1 !w-full !text-sm" placeholder="Contoh: UH 1 - Python Dasar" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-600">Cakupan Kelas</label>
            <select id="swal-uh-scope" class="swal2-input !m-0 !mt-1 !w-full !text-sm">
              <option value="ALL">Semua Kelas (Global via QR)</option>
              ${selectedKelas ? `<option value="${selectedKelas}">Hanya ${kelasAktifObj?.nama_kelas || selectedKelas}</option>` : ""}
            </select>
          </div>
          <label class="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-1 cursor-pointer">
            <input id="swal-uh-use-timer" type="checkbox" checked class="w-4 h-4" />
            <span>Gunakan waktu mundur (timer)</span>
          </label>
          <div id="swal-uh-durasi-wrap">
            <label class="text-xs font-semibold text-slate-600">Durasi (menit)</label>
            <input id="swal-uh-durasi" type="number" min="5" max="240" value="45" class="swal2-input !m-0 !mt-1 !w-full !text-sm" />
          </div>
          <label class="flex items-center gap-2 text-xs text-slate-600 pt-1 cursor-pointer">
            <input id="swal-uh-acak" type="checkbox" checked class="w-4 h-4" />
            <span>Acak urutan soal untuk siswa</span>
          </label>
        </div>
      `,
      didOpen: () => {
        const cb = document.getElementById("swal-uh-use-timer");
        const wrap = document.getElementById("swal-uh-durasi-wrap");
        cb?.addEventListener("change", () => {
          wrap.style.display = cb.checked ? "block" : "none";
        });
      },
      showCancelButton: true,
      confirmButtonText: "Simpan Draft",
      confirmButtonColor: "#21140d",
      preConfirm: () => {
        const judul = document.getElementById("swal-uh-judul").value.trim();
        const id_kelas = document.getElementById("swal-uh-scope").value;
        const pakai_timer = document.getElementById("swal-uh-use-timer").checked;
        const durasi_menit = pakai_timer
          ? Number(document.getElementById("swal-uh-durasi").value) || 45
          : 0;
        const acak_soal = document.getElementById("swal-uh-acak").checked;
        if (!judul) return Swal.showValidationMessage("Judul ulangan wajib diisi!");
        return { judul, id_kelas, pakai_timer, durasi_menit, acak_soal };
      },
    });
    if (!form) return;

    try {
      await createUlangan({ tanggal: todayStr, ...form });
      await loadUlangan();
      Swal.fire({ icon: "success", title: "Ulangan dibuat!", timer: 1200, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal membuat ulangan", text: err.message });
    }
  }

  async function handleToggleStatus(u, nextStatus) {
    try {
      const tokenKode =
        nextStatus === "AKTIF"
          ? Math.random().toString(36).substring(2, 8).toUpperCase()
          : u.token_kode;

      await setStatusUlangan(u.id_ulangan, nextStatus, tokenKode);
      const updated = { ...u, status: nextStatus, token_kode: tokenKode };
      setActiveUlangan(updated);
      await loadUlangan();
      Swal.fire({
        icon: "success",
        title: nextStatus === "AKTIF" ? "Ulangan Dibuka!" : "Ulangan Ditutup",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal mengubah status", text: err.message });
    }
  }

  async function handleDeleteUlangan(u, e) {
    e.stopPropagation();
    const ok = await Swal.fire({
      title: `Hapus "${u.judul}"?`,
      text: "Semua soal dan jawaban siswa di ulangan ini akan dihapus.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Ya, Hapus",
    });
    if (!ok.isConfirmed) return;
    try {
      await deleteUlangan(u.id_ulangan);
      if (activeUlangan?.id_ulangan === u.id_ulangan) setActiveUlangan(null);
      await loadUlangan();
      Swal.fire({ icon: "success", title: "Ulangan dihapus", timer: 1100, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal menghapus", text: err.message });
    }
  }

  async function handleOpenSoalModal(existing = null) {
    if (!activeUlangan) return;
    const isEdit = Boolean(existing);
    const initTipe = String(existing?.tipe || "PG").toUpperCase();

    const { value: form } = await Swal.fire({
      title: isEdit ? "Edit Soal" : "Tambah Soal Manual",
      width: 560,
      html: `
        <div class="text-left space-y-2.5 mt-2 text-xs">
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="font-semibold text-slate-600">Tipe Soal</label>
              <select id="swal-sl-tipe" class="swal2-input !m-0 !mt-1 !w-full !text-xs">
                <option value="PG" ${initTipe === "PG" ? "selected" : ""}>Pilihan Ganda (PG)</option>
                <option value="ESSAY" ${initTipe === "ESSAY" ? "selected" : ""}>Essay / Uraian</option>
              </select>
            </div>
            <div>
              <label class="font-semibold text-slate-600">Bobot Poin</label>
              <input id="swal-sl-bobot" type="number" min="1" value="${existing?.bobot ?? 10}" class="swal2-input !m-0 !mt-1 !w-full !text-xs" />
            </div>
          </div>
          <div>
            <label class="font-semibold text-slate-600">Pertanyaan</label>
            <textarea id="swal-sl-pertanyaan" rows="3" class="w-full mt-1 p-2.5 rounded-lg border border-slate-300 text-xs outline-none" placeholder="Tulis pertanyaan di sini...">${existing?.pertanyaan || ""}</textarea>
          </div>
          <div id="swal-sl-pg-wrap" class="space-y-2" style="display: ${initTipe === "PG" ? "block" : "none"}">
            <div class="grid grid-cols-2 gap-2">
              <input id="swal-sl-a" class="swal2-input !m-0 !w-full !text-xs" placeholder="Opsi A" value="${existing?.opsi_a || ""}" />
              <input id="swal-sl-b" class="swal2-input !m-0 !w-full !text-xs" placeholder="Opsi B" value="${existing?.opsi_b || ""}" />
              <input id="swal-sl-c" class="swal2-input !m-0 !w-full !text-xs" placeholder="Opsi C" value="${existing?.opsi_c || ""}" />
              <input id="swal-sl-d" class="swal2-input !m-0 !w-full !text-xs" placeholder="Opsi D" value="${existing?.opsi_d || ""}" />
            </div>
            <div>
              <label class="font-semibold text-slate-600">Kunci Jawaban PG</label>
              <select id="swal-sl-kunci" class="swal2-input !m-0 !mt-1 !w-full !text-xs">
                ${["A", "B", "C", "D"]
                  .map((o) => `<option value="${o}" ${String(existing?.kunci_pg || "A").toUpperCase() === o ? "selected" : ""}>${o}</option>`)
                  .join("")}
              </select>
            </div>
          </div>
        </div>
      `,
      didOpen: () => {
        const tipeEl = document.getElementById("swal-sl-tipe");
        const pgWrap = document.getElementById("swal-sl-pg-wrap");
        tipeEl?.addEventListener("change", () => {
          pgWrap.style.display = tipeEl.value === "PG" ? "block" : "none";
        });
      },
      showCancelButton: true,
      confirmButtonText: isEdit ? "Simpan Perubahan" : "Tambah Soal",
      confirmButtonColor: "#21140d",
      preConfirm: () => {
        const tipe = document.getElementById("swal-sl-tipe").value;
        const bobot = Number(document.getElementById("swal-sl-bobot").value) || 10;
        const pertanyaan = document.getElementById("swal-sl-pertanyaan").value.trim();
        if (!pertanyaan) return Swal.showValidationMessage("Pertanyaan wajib diisi!");
        return {
          tipe,
          bobot,
          pertanyaan,
          opsi_a: tipe === "PG" ? document.getElementById("swal-sl-a").value.trim() : "",
          opsi_b: tipe === "PG" ? document.getElementById("swal-sl-b").value.trim() : "",
          opsi_c: tipe === "PG" ? document.getElementById("swal-sl-c").value.trim() : "",
          opsi_d: tipe === "PG" ? document.getElementById("swal-sl-d").value.trim() : "",
          kunci_pg: tipe === "PG" ? document.getElementById("swal-sl-kunci").value : "",
        };
      },
    });
    if (!form) return;

    try {
      if (isEdit) {
        await updateSoal(existing.id_soal, form);
      } else {
        await addSoal(activeUlangan.id_ulangan, form);
      }
      await loadSoal(activeUlangan.id_ulangan);
      Swal.fire({
        icon: "success",
        title: isEdit ? "Soal diperbarui!" : "Soal ditambahkan!",
        timer: 1100,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal menyimpan soal", text: err.message });
    }
  }

  async function handleDeleteSingleSoal(s, idx) {
    const ok = await Swal.fire({
      title: `Hapus Soal #${idx + 1}?`,
      text: s.pertanyaan.slice(0, 80),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Ya, Hapus",
    });
    if (!ok.isConfirmed) return;
    try {
      await deleteSoal(s.id_soal);
      await loadSoal(activeUlangan.id_ulangan);
      Swal.fire({ icon: "success", title: "Soal dihapus", timer: 1000, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal menghapus soal", text: err.message });
    }
  }

  async function handleResetAllSoal() {
    if (!activeUlangan || soalList.length === 0) return;
    const ok = await Swal.fire({
      title: "Reset semua soal?",
      text: `Semua ${soalList.length} soal di ulangan ini akan dikosongkan. Kamu bisa upload ulang dari Excel atau tambah manual.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Ya, Reset",
    });
    if (!ok.isConfirmed) return;
    try {
      await resetSoalUlangan(activeUlangan.id_ulangan);
      await loadSoal(activeUlangan.id_ulangan);
      Swal.fire({ icon: "success", title: "Semua soal dikosongkan", timer: 1100, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal mereset soal", text: err.message });
    }
  }

  function handleDownloadTemplateSoal() {
    const sample = [
      {
        tipe: "PG",
        pertanyaan: "Apa output dari print(2 + 3 * 2)?",
        opsi_a: "10",
        opsi_b: "8",
        opsi_c: "12",
        opsi_d: "6",
        kunci_pg: "B",
        bobot: 10,
      },
      {
        tipe: "ESSAY",
        pertanyaan: "Jelaskan perbedaan antara perulangan for dan while di Python!",
        opsi_a: "",
        opsi_b: "",
        opsi_c: "",
        opsi_d: "",
        kunci_pg: "",
        bobot: 20,
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template_Soal");
    XLSX.writeFile(wb, "Template_Soal_Ulangan.xlsx");
  }

  async function handleImportSoalExcel(e) {
    const file = e.target.files?.[0];
    if (!file || !activeUlangan) return;
    e.target.value = "";
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const raw = XLSX.utils.sheet_to_json(ws, { defval: "" });

      const soalParsed = raw
        .map((r, i) => ({
          nomor: i + 1,
          tipe: String(r.tipe || "PG").trim().toUpperCase() === "ESSAY" ? "ESSAY" : "PG",
          pertanyaan: String(r.pertanyaan || "").trim(),
          opsi_a: String(r.opsi_a || "").trim(),
          opsi_b: String(r.opsi_b || "").trim(),
          opsi_c: String(r.opsi_c || "").trim(),
          opsi_d: String(r.opsi_d || "").trim(),
          kunci_pg: String(r.kunci_pg || "").trim().toUpperCase(),
          bobot: Number(r.bobot) || 10,
          media_url: "",
        }))
        .filter((s) => s.pertanyaan !== "");

      if (soalParsed.length === 0) {
        return Swal.fire({ icon: "error", title: "File kosong", text: "Pastikan kolom 'pertanyaan' terisi." });
      }

      const ok = await Swal.fire({
        title: `Import ${soalParsed.length} soal?`,
        text: "Soal akan menggantikan daftar soal sebelumnya di ulangan ini.",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Ya, Import",
        confirmButtonColor: "#059669",
      });
      if (!ok.isConfirmed) return;

      Swal.fire({ title: "Mengimport soal...", allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      await importSoalBulk(activeUlangan.id_ulangan, soalParsed);
      await loadSoal(activeUlangan.id_ulangan);
      Swal.fire({ icon: "success", title: `${soalParsed.length} soal berhasil diimport!`, timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal import soal", text: err.message });
    }
  }

  async function handleUploadSoalMedia(idSoal, e) {
    const file = e.target.files?.[0];
    if (!file || !activeUlangan) return;
    e.target.value = "";

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        Swal.fire({ title: "Mengupload gambar...", allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        await uploadSoalMedia(idSoal, reader.result);
        await loadSoal(activeUlangan.id_ulangan);
        Swal.fire({ icon: "success", title: "Gambar soal terpasang!", timer: 1200, showConfirmButton: false });
      } catch (err) {
        Swal.fire({ icon: "error", title: "Gagal upload gambar", text: err.message });
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleRemoveSoalMedia(idSoal) {
    try {
      await removeSoalMedia(idSoal);
      await loadSoal(activeUlangan.id_ulangan);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal menghapus gambar", text: err.message });
    }
  }

  const essaySoalList = useMemo(
    () => soalList.filter((s) => String(s.tipe).toUpperCase() === "ESSAY"),
    [soalList]
  );

  const uniqueKelasDiHasil = useMemo(
    () => Array.from(new Set(hasilList.map((h) => String(h.id_kelas || "-")).filter(Boolean))),
    [hasilList]
  );

  const filteredHasilList = useMemo(() => {
    if (filterHasilKelas === "ALL") return hasilList;
    return hasilList.filter((h) => String(h.id_kelas) === filterHasilKelas);
  }, [hasilList, filterHasilKelas]);

  function handleSelectHasil(h) {
    setSelectedHasil(h);
    let existingScores = {};
    try {
      existingScores = h.nilai_essay_json ? JSON.parse(h.nilai_essay_json) : {};
    } catch {
      existingScores = {};
    }
    setDraftEssayScores(existingScores);
  }

  const totalDraftEssay = useMemo(
    () => Object.values(draftEssayScores).reduce((sum, v) => sum + (Number(v) || 0), 0),
    [draftEssayScores]
  );

  async function handleSaveNilaiSiswa() {
    if (!selectedHasil || !activeUlangan) return;
    const skorPg = Number(selectedHasil.skor_pg) || 0;
    const nilaiAkhir = skorPg + totalDraftEssay;

    setSavingNilai(true);
    try {
      await saveNilaiEssay({
        id_hasil: selectedHasil.id_hasil,
        id_kelas: selectedHasil.id_kelas || selectedKelas,
        id_siswa: selectedHasil.id_siswa,
        nama_siswa: selectedHasil.nama_siswa,
        judul_ulangan: activeUlangan.judul,
        tanggal: todayStr,
        nilai_essay_json: JSON.stringify(draftEssayScores),
        skor_essay: totalDraftEssay,
        nilai_akhir: nilaiAkhir,
        sync_ke_leaderboard: true,
      });
      await loadHasil(activeUlangan.id_ulangan);
      setSelectedHasil((prev) =>
        prev
          ? {
              ...prev,
              skor_essay: totalDraftEssay,
              nilai_akhir: nilaiAkhir,
              status_koreksi: "SELESAI",
              nilai_essay_json: JSON.stringify(draftEssayScores),
            }
          : null
      );
      Swal.fire({
        icon: "success",
        title: `Nilai ${selectedHasil.nama_siswa} disimpan (${nilaiAkhir})!`,
        text: "Otomatis masuk ke Leaderboard kelas siswa.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Gagal menyimpan nilai", text: err.message });
    } finally {
      setSavingNilai(false);
    }
  }

  function handleExportHasilExcel() {
    if (!activeUlangan || filteredHasilList.length === 0) return;
    const rows = filteredHasilList.map((h) => ({
      Kelas: h.id_kelas || "-",
      NIS: h.nis || "-",
      "Nama Siswa": h.nama_siswa || "-",
      "Skor PG (Auto)": Number(h.skor_pg) || 0,
      "Skor Essay": Number(h.skor_essay) || 0,
      "Nilai Akhir": Number(h.nilai_akhir) || 0,
      "Status Koreksi": h.status_koreksi || "MENUNGGU",
      "Pindah Tab": Number(h.pelanggaran_tab) || 0,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Hasil_Ulangan");
    XLSX.writeFile(wb, `Hasil_${activeUlangan.judul.replace(/\s+/g, "_")}.xlsx`);
  }

  const qrPayloadStr = activeUlangan
    ? JSON.stringify({
        type: "QUIZ",
        id_ulangan: activeUlangan.id_ulangan,
        id_kelas: activeUlangan.id_kelas || "ALL",
        judul: activeUlangan.judul,
        pakai_timer: Number(activeUlangan.durasi_menit) > 0,
        durasi_menit: Number(activeUlangan.durasi_menit) || 0,
        token_kode: activeUlangan.token_kode || "",
      })
    : "";

  const isGlobal = (u) => String(u?.id_kelas || "ALL").toUpperCase() === "ALL";
  const hasTimer = (u) => Number(u?.durasi_menit) > 0;

  if (!activeUlangan) {
    return (
      <div className="space-y-5">
        <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-stone-900 flex items-center gap-2">
              <ClipboardCheck size={19} className="text-[#92400e]" /> Ulangan Harian
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Bisa dipakai untuk semua kelas via QR · Atur pakai timer mundur atau tanpa batas waktu.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreateUlangan}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-xs font-bold"
          >
            <Plus size={15} /> Buat Ulangan Baru
          </button>
        </div>

        {loading ? (
          <div className="bg-white p-10 rounded-3xl border border-stone-200 text-center text-xs text-stone-400">
            Memuat daftar ulangan...
          </div>
        ) : daftarUlangan.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-dashed border-stone-300 text-center text-sm text-stone-400">
            Belum ada ulangan harian. Klik <strong>Buat Ulangan Baru</strong> untuk mulai.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {daftarUlangan.map((u) => {
              const status = String(u.status || "DRAFT").toUpperCase();
              return (
                <div
                  key={u.id_ulangan}
                  onClick={() => openUlangan(u, "soal")}
                  className="cursor-pointer bg-white p-5 rounded-3xl border border-stone-200/90 hover:border-amber-300 hover:bg-amber-50/30 shadow-xs transition flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-black text-sm text-stone-900 truncate">{u.judul}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-500 mt-1">
                        <span className="inline-flex items-center gap-1">
                          {hasTimer(u) ? <Clock size={12} /> : <InfinityIcon size={12} />}
                          {hasTimer(u) ? `${u.durasi_menit} menit` : "Tanpa Timer"}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Globe size={12} />
                          {isGlobal(u) ? "Semua Kelas" : `Kelas ${u.id_kelas}`}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                        status === "AKTIF"
                          ? "bg-emerald-100 text-emerald-800"
                          : status === "TUTUP"
                          ? "bg-stone-200 text-stone-700"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openUlangan(u, "qr");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#f3e4d7] text-[#3a2214] text-xs font-bold inline-flex items-center gap-1"
                      >
                        <QrCode size={13} /> QR
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openUlangan(u, "koreksi");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 size={13} /> Koreksi
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteUlangan(u, e)}
                      className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-3xl border border-stone-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActiveUlangan(null)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold shrink-0"
          >
            <ArrowLeft size={14} /> Kembali
          </button>
          <div className="min-w-0">
            <h2 className="text-base font-black text-stone-900 truncate">{activeUlangan.judul}</h2>
            <p className="text-[11px] text-stone-500">
              {hasTimer(activeUlangan) ? `${activeUlangan.durasi_menit} menit` : "Tanpa Timer"} ·{" "}
              {isGlobal(activeUlangan) ? "Semua Kelas" : `Kelas ${activeUlangan.id_kelas}`} · Status:{" "}
              <strong>{activeUlangan.status || "DRAFT"}</strong>
            </p>
          </div>
        </div>
        <div className="flex rounded-xl bg-stone-100 p-1 text-xs font-bold">
          {[
            { k: "soal", l: `Soal (${soalList.length})` },
            { k: "qr", l: "QR Ujian" },
            { k: "koreksi", l: `Koreksi (${hasilList.length})` },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setSubTab(t.k)}
              className={`px-3 py-1.5 rounded-lg ${subTab === t.k ? "bg-white shadow-xs text-stone-900" : "text-stone-500"}`}
            >
              {t.l}
            </button>
          ))}
        </div>
      </div>

      {subTab === "soal" && (
        <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80">
            <button
              type="button"
              onClick={() => handleOpenSoalModal(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-xs font-bold"
            >
              <Plus size={14} /> Tambah Soal
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplateSoal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold hover:bg-stone-100"
            >
              <Download size={14} /> Template Excel
            </button>
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
              <Upload size={14} /> Upload Excel
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportSoalExcel} className="hidden" />
            </label>
            {soalList.length > 0 && (
              <button
                type="button"
                onClick={handleResetAllSoal}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold"
              >
                <RotateCcw size={13} /> Reset Semua Soal
              </button>
            )}
          </div>

          {soalList.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-2xl">
              Belum ada soal. Klik <strong>Tambah Soal</strong> atau <strong>Upload Excel</strong> untuk mulai.
            </div>
          ) : (
            <div className="space-y-3">
              {soalList.map((s, idx) => (
                <div key={s.id_soal || idx} className="p-4 rounded-2xl border border-stone-200/80 bg-stone-50/50 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-black text-stone-900">
                      #{idx + 1}. {s.pertanyaan}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#f3e4d7] text-[#3a2214]">
                        {s.tipe}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-200 text-stone-700">
                        {s.bobot} poin
                      </span>
                      <button
                        type="button"
                        title="Edit soal"
                        onClick={() => handleOpenSoalModal(s)}
                        className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-600 hover:bg-amber-50 hover:text-amber-800"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        title="Hapus soal ini"
                        onClick={() => handleDeleteSingleSoal(s, idx)}
                        className="p-1.5 rounded-lg bg-white border border-stone-200 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="pt-1 space-y-2">
                    {s.media_url && (
                      <div className="relative inline-block">
                        <img
                          src={s.media_url}
                          alt={`Media soal ${idx + 1}`}
                          className="max-h-56 rounded-xl border border-stone-200 bg-white object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSoalMedia(s.id_soal)}
                          className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[10px] font-bold hover:bg-rose-700"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                    <div>
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-600 hover:bg-stone-100 text-[11px] font-bold cursor-pointer">
                        <ImageIcon size={13} /> {s.media_url ? "Ganti Gambar" : "Tambah Gambar"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadSoalMedia(s.id_soal, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {String(s.tipe).toUpperCase() === "PG" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-stone-600 pt-1">
                      {["A", "B", "C", "D"].map((opt) => {
                        const isKey = String(s.kunci_pg).toUpperCase() === opt;
                        return (
                          <div
                            key={opt}
                            className={`px-3 py-1.5 rounded-xl border ${
                              isKey
                                ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                                : "bg-white border-stone-200"
                            }`}
                          >
                            {opt}. {s[`opsi_${opt.toLowerCase()}`] || "-"} {isKey && "✓"}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === "qr" && (
        <div className="bg-white p-8 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2">
            {String(activeUlangan.status).toUpperCase() !== "AKTIF" ? (
              <button
                type="button"
                onClick={() => handleToggleStatus(activeUlangan, "AKTIF")}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <Play size={15} /> Buka Ulangan & Aktifkan QR
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleToggleStatus(activeUlangan, "TUTUP")}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
              >
                <Square size={14} /> Tutup Ulangan
              </button>
            )}
          </div>

          <div className="p-6 rounded-3xl bg-stone-50 border border-dashed border-stone-300">
            {String(activeUlangan.status).toUpperCase() === "AKTIF" ? (
              <div className="p-3 bg-white rounded-2xl shadow-xs">
                <QRCodeSVG value={qrPayloadStr} size={240} level="M" />
              </div>
            ) : (
              <div className="w-60 h-60 flex items-center justify-center text-xs text-stone-400">
                Aktifkan ulangan untuk memunculkan QR Code.
              </div>
            )}
          </div>
          <p className="text-xs text-stone-500 max-w-md">
            {isGlobal(activeUlangan)
              ? "QR ini berlaku untuk semua kelas. Siswa cukup scan dari HP yang sudah login tanpa input kode."
              : "QR ini khusus untuk kelas yang dipilih. Siswa cukup scan dari HP yang sudah login."}
          </p>
        </div>
      )}

      {subTab === "koreksi" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-5 bg-white p-5 rounded-3xl border border-stone-200/90 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-stone-900">Daftar Siswa ({filteredHasilList.length})</h3>
              <div className="flex items-center gap-1.5">
                {uniqueKelasDiHasil.length > 1 && (
                  <select
                    value={filterHasilKelas}
                    onChange={(e) => setFilterHasilKelas(e.target.value)}
                    className="px-2 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-xs font-bold"
                  >
                    <option value="ALL">Semua Kelas</option>
                    {uniqueKelasDiHasil.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => loadHasil(activeUlangan.id_ulangan)}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700"
                >
                  <RefreshCw size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleExportHasilExcel}
                  disabled={filteredHasilList.length === 0}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#21140d] disabled:opacity-40 text-amber-200 text-xs font-bold"
                >
                  <FileSpreadsheet size={13} /> Excel
                </button>
              </div>
            </div>
            <div className="divide-y divide-stone-100 max-h-[460px] overflow-y-auto">
              {filteredHasilList.length === 0 ? (
                <div className="py-10 text-center text-xs text-stone-400">Belum ada siswa yang mengumpulkan.</div>
              ) : (
                filteredHasilList.map((h) => {
                  const active = selectedHasil?.id_hasil === h.id_hasil;
                  return (
                    <button
                      key={h.id_hasil}
                      type="button"
                      onClick={() => handleSelectHasil(h)}
                      className={`w-full text-left px-3.5 py-3 rounded-2xl transition flex items-center justify-between gap-2 ${
                        active ? "bg-[#f3e4d7]" : "hover:bg-stone-50"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900 truncate">
                          {h.nama_siswa}{" "}
                          <span className="text-[10px] font-mono text-stone-400">({h.id_kelas || "-"})</span>
                        </div>
                        <div className="text-[11px] text-stone-500">
                          PG: {Number(h.skor_pg) || 0} · Essay: {Number(h.skor_essay) || 0}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-black text-[#92400e] tabular-nums">
                          {Number(h.nilai_akhir) || 0}
                        </div>
                        <div className="text-[9px] font-bold text-stone-400 uppercase">
                          {h.status_koreksi || "MENUNGGU"}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="xl:col-span-7 bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
            {!selectedHasil ? (
              <div className="py-16 text-center text-xs text-stone-400">
                Pilih salah satu siswa di sebelah kiri untuk mengoreksi jawaban essay per nomor.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div>
                    <h3 className="text-base font-black text-stone-900">
                      {selectedHasil.nama_siswa}{" "}
                      <span className="text-xs font-mono text-stone-400">({selectedHasil.id_kelas || "-"})</span>
                    </h3>
                    <p className="text-xs text-stone-500">
                      Skor PG (otomatis): <strong>{Number(selectedHasil.skor_pg) || 0}</strong> · Total Draft Essay:{" "}
                      <strong>{totalDraftEssay}</strong> · Nilai Akhir:{" "}
                      <strong className="text-[#92400e]">{(Number(selectedHasil.skor_pg) || 0) + totalDraftEssay}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={savingNilai}
                    onClick={handleSaveNilaiSiswa}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold"
                  >
                    <Save size={14} /> {savingNilai ? "Menyimpan..." : "Simpan Semua Nilai"}
                  </button>
                </div>

                {essaySoalList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-stone-400">
                    Tidak ada soal essay di ulangan ini. Klik <strong>Simpan Semua Nilai</strong> untuk mengirim skor PG ke Leaderboard.
                  </div>
                ) : (
                  (() => {
                    let jawabanMap = {};
                    try {
                      jawabanMap = selectedHasil.jawaban_essay_json
                        ? JSON.parse(selectedHasil.jawaban_essay_json)
                        : {};
                    } catch {
                      jawabanMap = {};
                    }
                    return (
                      <div className="space-y-3">
                        {essaySoalList.map((s, idx) => (
                          <div key={s.id_soal} className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-xs font-bold text-stone-900">
                                Essay #{idx + 1}: {s.pertanyaan}
                              </div>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 shrink-0">
                                Maks {s.bobot}
                              </span>
                            </div>
                            <div className="p-3 rounded-xl bg-white border border-stone-200 text-xs text-stone-700 whitespace-pre-wrap">
                              {jawabanMap[s.id_soal] || "(Siswa tidak mengisi jawaban)"}
                            </div>
                            <div className="flex items-center gap-2">
                              <label className="text-xs font-bold text-stone-600">Nilai:</label>
                              <input
                                type="number"
                                min="0"
                                max={Number(s.bobot) || 100}
                                value={draftEssayScores[s.id_soal] ?? ""}
                                onChange={(e) =>
                                  setDraftEssayScores((prev) => ({
                                    ...prev,
                                    [s.id_soal]: e.target.value === "" ? 0 : Number(e.target.value),
                                  }))
                                }
                                placeholder="0"
                                className="w-24 px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-sm font-bold outline-none focus:border-[#92400e]"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}