import { supabase } from "../lib/supabase";

export async function getKelas() {
    const { data, error } = await supabase
        .from("kelas")
        .select("*")
        .order("nama_kelas", { ascending: true });
    if (error) throw error;
    return data || [];
}

export async function addKelas({ nama_kelas, tahun_ajaran }) {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user)
        throw new Error("Sesi guru tidak ditemukan. Silakan login ulang.");

    const { data, error } = await supabase
        .from("kelas")
        .insert([
            {
                guru_id: user.id,
                nama_kelas: nama_kelas.trim(),
                tahun_ajaran: tahun_ajaran.trim(),
            },
        ])
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function updateKelas(id_kelas, { nama_kelas, tahun_ajaran }) {
    const { data, error } = await supabase
        .from("kelas")
        .update({
            nama_kelas: nama_kelas.trim(),
            tahun_ajaran: tahun_ajaran.trim(),
        })
        .eq("id_kelas", id_kelas)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function deleteKelas(id_kelas) {
    const { error } = await supabase
        .from("kelas")
        .delete()
        .eq("id_kelas", id_kelas);
    if (error) throw error;
}

export async function getSiswa(id_kelas) {
    const { data, error } = await supabase
        .from("siswa")
        .select("*")
        .eq("id_kelas", id_kelas)
        .order("nama_siswa", { ascending: true });
    if (error) throw error;
    return data || [];
}

export async function addSiswa({ id_kelas, nis, nama_siswa }) {
    const { data, error } = await supabase
        .from("siswa")
        .insert([
            {
                id_kelas,
                nis: String(nis || "").trim(),
                nama_siswa: String(nama_siswa || "").trim(),
            },
        ])
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function addSiswaBulk(id_kelas, siswaList) {
    const rows = siswaList.map((s) => ({
        id_kelas,
        nis: String(s.nis || "").trim(),
        nama_siswa: String(s.nama_siswa || "").trim(),
    }));
    const { data, error } = await supabase.from("siswa").insert(rows).select();
    if (error) throw error;
    return data;
}

export async function updateSiswa(id_siswa, { nis, nama_siswa }) {
    const { data, error } = await supabase
        .from("siswa")
        .update({
            nis: String(nis || "").trim(),
            nama_siswa: String(nama_siswa || "").trim(),
        })
        .eq("id_siswa", id_siswa)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function deleteSiswa(id_siswa) {
    const { error } = await supabase
        .from("siswa")
        .delete()
        .eq("id_siswa", id_siswa);
    if (error) throw error;
}
