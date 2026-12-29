import { supabase } from "../lib/supabase";

async function getGuruKelasIds() {
    const {
        data: { user },
        error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) throw new Error("Sesi login tidak ditemukan.");

    const { data: kelasRows, error } = await supabase
        .from("kelas")
        .select("id_kelas")
        .eq("guru_id", user.id);

    if (error) throw error;
    return (kelasRows || []).map((k) => k.id_kelas);
}

export async function getUlangan() {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const kelasIds = await getGuruKelasIds();
    const { data, error } = await supabase
        .from("ulangan")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) throw error;

    const kelasSet = new Set(kelasIds.map(String));
    return (data || []).filter((u) => {
        if (u.guru_id) return String(u.guru_id) === String(user.id);
        if (String(u.id_kelas || "").toUpperCase() === "ALL") return true;
        return kelasSet.has(String(u.id_kelas));
    });
}

export async function createUlangan(payload) {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Sesi login tidak ditemukan.");

    const { data, error } = await supabase
        .from("ulangan")
        .insert({
            guru_id: user.id,
            judul: payload.judul,
            id_kelas: payload.id_kelas,
            tanggal: payload.tanggal,
            pakai_timer: Boolean(payload.pakai_timer),
            durasi_menit: Number(payload.durasi_menit) || 0,
            acak_soal: Boolean(payload.acak_soal),
            status: "DRAFT",
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function setStatusUlangan(id_ulangan, status, token_kode) {
    const { data, error } = await supabase
        .from("ulangan")
        .update({ status, token_kode })
        .eq("id_ulangan", id_ulangan)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteUlangan(id_ulangan) {
    const { error } = await supabase
        .from("ulangan")
        .delete()
        .eq("id_ulangan", id_ulangan);
    if (error) throw error;
}

export async function getSoalUlangan(id_ulangan) {
    const { data, error } = await supabase
        .from("soal_ulangan")
        .select("*")
        .eq("id_ulangan", id_ulangan)
        .order("nomor", { ascending: true });

    if (error) throw error;
    return data || [];
}

export async function addSoal(id_ulangan, payload) {
    const { data, error } = await supabase
        .from("soal_ulangan")
        .insert({
            id_ulangan,
            tipe: payload.tipe,
            bobot: Number(payload.bobot) || 10,
            pertanyaan: payload.pertanyaan,
            opsi_a: payload.opsi_a || "",
            opsi_b: payload.opsi_b || "",
            opsi_c: payload.opsi_c || "",
            opsi_d: payload.opsi_d || "",
            kunci_pg: payload.kunci_pg || "",
            media_url: payload.media_url || "",
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateSoal(id_soal, payload) {
    const { data, error } = await supabase
        .from("soal_ulangan")
        .update({
            tipe: payload.tipe,
            bobot: Number(payload.bobot) || 10,
            pertanyaan: payload.pertanyaan,
            opsi_a: payload.opsi_a || "",
            opsi_b: payload.opsi_b || "",
            opsi_c: payload.opsi_c || "",
            opsi_d: payload.opsi_d || "",
            kunci_pg: payload.kunci_pg || "",
        })
        .eq("id_soal", id_soal)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteSoal(id_soal) {
    const { error } = await supabase
        .from("soal_ulangan")
        .delete()
        .eq("id_soal", id_soal);
    if (error) throw error;
}

export async function resetSoalUlangan(id_ulangan) {
    const { error } = await supabase
        .from("soal_ulangan")
        .delete()
        .eq("id_ulangan", id_ulangan);
    if (error) throw error;
}

export async function importSoalBulk(id_ulangan, soalList) {
    await resetSoalUlangan(id_ulangan);
    const rows = soalList.map((s, i) => ({
        id_ulangan,
        nomor: s.nomor ?? i + 1,
        tipe: s.tipe,
        pertanyaan: s.pertanyaan,
        opsi_a: s.opsi_a || "",
        opsi_b: s.opsi_b || "",
        opsi_c: s.opsi_c || "",
        opsi_d: s.opsi_d || "",
        kunci_pg: s.kunci_pg || "",
        bobot: Number(s.bobot) || 10,
        media_url: s.media_url || "",
    }));

    const { error } = await supabase.from("soal_ulangan").insert(rows);
    if (error) throw error;
}

export async function uploadSoalMedia(id_soal, base64DataUrl) {
    const { data, error } = await supabase
        .from("soal_ulangan")
        .update({ media_url: base64DataUrl })
        .eq("id_soal", id_soal)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function removeSoalMedia(id_soal) {
    const { error } = await supabase
        .from("soal_ulangan")
        .update({ media_url: "" })
        .eq("id_soal", id_soal);
    if (error) throw error;
}

export async function getHasilUlangan(id_ulangan) {
    const { data, error } = await supabase
        .from("hasil_ulangan")
        .select("*")
        .eq("id_ulangan", id_ulangan)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
}

export async function saveNilaiEssay({
    id_hasil,
    id_kelas,
    id_siswa,
    nama_siswa,
    judul_ulangan,
    tanggal,
    nilai_essay_json,
    skor_essay,
    nilai_akhir,
    sync_ke_leaderboard = true,
}) {
    const { data, error } = await supabase
        .from("hasil_ulangan")
        .update({
            nilai_essay_json,
            skor_essay: Number(skor_essay) || 0,
            nilai_akhir: Number(nilai_akhir) || 0,
            status_koreksi: "SELESAI",
        })
        .eq("id_hasil", id_hasil)
        .select()
        .single();

    if (error) throw error;

    if (sync_ke_leaderboard && id_kelas && id_siswa) {
        await supabase.from("nilai").insert({
            tanggal,
            id_kelas,
            id_siswa,
            nama_siswa: nama_siswa || "",
            nilai: Number(nilai_akhir) || 0,
            keterangan: `Ulangan: ${judul_ulangan}`,
        });
    }

    return data;
}
