import { supabase } from "../lib/supabase";

export async function getNilai(id_kelas = "ALL") {
    let query = supabase.from("nilai").select("*");
    if (id_kelas && id_kelas !== "ALL") {
        query = query.eq("id_kelas", id_kelas);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
}

export async function addNilai({
    tanggal,
    id_kelas,
    id_siswa,
    nama_siswa,
    nilai,
    keterangan = "Tugas Individu",
}) {
    const { data, error } = await supabase
        .from("nilai")
        .insert([
            {
                tanggal,
                id_kelas,
                id_siswa,
                nama_siswa,
                nilai: Number(nilai),
                keterangan,
            },
        ])
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function getKelompok(id_kelas) {
    const { data, error } = await supabase
        .from("kelompok")
        .select("*")
        .eq("id_kelas", id_kelas);
    if (error) throw error;
    return (data || []).map((k) => ({
        id_kelompok: String(k.id_kelompok),
        nama_kelompok: k.nama_kelompok,
        anggota_ids: Array.isArray(k.anggota_ids)
            ? k.anggota_ids.map(String)
            : [],
    }));
}

export async function saveKelompokBulk(id_kelas, kelompokList) {
    const rows = kelompokList.map((k) => ({
        id_kelas,
        nama_kelompok: k.nama_kelompok,
        anggota_ids: k.anggota_ids,
    }));
    const { data, error } = await supabase
        .from("kelompok")
        .insert(rows)
        .select();
    if (error) throw error;
    return data;
}

export async function deleteTugasKelompok(id_kelas, nama_tugas) {
    const { error } = await supabase
        .from("kelompok")
        .delete()
        .eq("id_kelas", id_kelas)
        .ilike("nama_kelompok", `${nama_tugas} - %`);
    if (error) throw error;
}

export async function getNilaiKelompok(id_kelas) {
    const { data, error } = await supabase
        .from("nilai_kelompok")
        .select("*")
        .eq("id_kelas", id_kelas);
    if (error) throw error;
    return data || [];
}

export async function addNilaiKelompok({
    tanggal,
    id_kelas,
    id_kelompok,
    nilai,
    keterangan,
    anggota_ids = [],
    siswaById = {},
}) {
    const { error: errKlp } = await supabase.from("nilai_kelompok").insert([
        {
            tanggal,
            id_kelas,
            id_kelompok,
            nilai: Number(nilai),
            keterangan,
        },
    ]);
    if (errKlp) throw errKlp;

    if (anggota_ids.length > 0) {
        const rows = anggota_ids.map((id) => ({
            tanggal,
            id_kelas,
            id_siswa: String(id),
            nama_siswa: siswaById[String(id)]?.nama_siswa || `ID ${id}`,
            nilai: Number(nilai),
            keterangan: `[Kelompok] ${keterangan}`,
        }));
        const { error: errIndiv } = await supabase.from("nilai").insert(rows);
        if (errIndiv) throw errIndiv;
    }
}
