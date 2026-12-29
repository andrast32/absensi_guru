import { supabase } from "../lib/supabase";

export async function updateTokenSesi({
    id_kelas,
    session_id,
    token_kode,
    expired_at,
    status = "AKTIF",
    unlock_key,
}) {
    const payload = {
        id_kelas,
        session_id,
        token_kode,
        expired_at,
        status,
    };
    if (unlock_key !== undefined) payload.unlock_key = String(unlock_key);

    const { data, error } = await supabase
        .from("sesi")
        .upsert(payload, { onConflict: "id_kelas" })
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function unlockDeviceSesi(id_kelas) {
    const { data, error } = await supabase
        .from("sesi")
        .update({ unlock_key: String(Date.now()) })
        .eq("id_kelas", id_kelas)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function endSesiDanTandaiTidakHadir(id_kelas, tanggal) {
    await supabase
        .from("sesi")
        .update({ status: "NONAKTIF" })
        .eq("id_kelas", id_kelas);

    const [{ data: siswaList }, { data: sudahAbsen }] = await Promise.all([
        supabase.from("siswa").select("*").eq("id_kelas", id_kelas),
        supabase
            .from("absensi")
            .select("id_siswa")
            .eq("id_kelas", id_kelas)
            .eq("tanggal", tanggal),
    ]);

    const sudahSet = new Set((sudahAbsen || []).map((a) => String(a.id_siswa)));
    const belumAbsen = (siswaList || []).filter(
        (s) => !sudahSet.has(String(s.id_siswa)),
    );

    if (belumAbsen.length > 0) {
        const rows = belumAbsen.map((s) => ({
            tanggal,
            jam: "-",
            id_kelas,
            id_siswa: s.id_siswa,
            nama_siswa: s.nama_siswa,
            status: "TIDAK HADIR",
            foto_url: "",
        }));
        const { error } = await supabase.from("absensi").insert(rows);
        if (error) throw error;
    }
}

export async function getAbsensi({
    id_kelas,
    tanggal,
    bulan,
    semester,
    tahun,
}) {
    let query = supabase
        .from("absensi")
        .select("*")
        .eq("id_kelas", id_kelas)
        .order("tanggal", { ascending: true })
        .order("jam", { ascending: true });

    if (tanggal) {
        query = query.eq("tanggal", tanggal);
    } else if (bulan) {
        // bulan format: "YYYY-MM"
        const [y, m] = bulan.split("-");
        const lastDay = new Date(Number(y), Number(m), 0).getDate();
        query = query
            .gte("tanggal", `${bulan}-01`)
            .lte("tanggal", `${bulan}-${String(lastDay).padStart(2, "0")}`);
    } else if (semester && tahun) {
        if (semester === "ganjil") {
            query = query
                .gte("tanggal", `${tahun}-07-01`)
                .lte("tanggal", `${tahun}-12-31`);
        } else {
            query = query
                .gte("tanggal", `${tahun}-01-01`)
                .lte("tanggal", `${tahun}-06-30`);
        }
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
}

export async function updateStatusAbsen({
    id_kelas,
    id_siswa,
    tanggal,
    status,
}) {
    const { data, error } = await supabase
        .from("absensi")
        .update({ status })
        .eq("id_kelas", id_kelas)
        .eq("id_siswa", id_siswa)
        .eq("tanggal", tanggal)
        .select();
    if (error) throw error;
    return data;
}

export async function getResetRequests() {
    const { data, error } = await supabase
        .from("reset_requests")
        .select("*")
        .order("requested_at", { ascending: false });
    if (error) throw error;
    return data || [];
}

export async function approveResetRequest(request_id) {
    const { data, error } = await supabase
        .from("reset_requests")
        .update({ status: "APPROVED" })
        .eq("request_id", request_id)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function rejectResetRequest(request_id, note = "") {
    const { data, error } = await supabase
        .from("reset_requests")
        .update({ status: "REJECTED", note: note.trim() })
        .eq("request_id", request_id)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function resetDataExceptSiswa() {
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Sesi login tidak ditemukan.");

    const { data: kelasRows, error: errKelas } = await supabase
        .from("kelas")
        .select("id_kelas")
        .eq("guru_id", user.id);

    if (errKelas) throw errKelas;
    const kelasIds = (kelasRows || []).map((k) => k.id_kelas);
    if (kelasIds.length === 0) return;

    const tables = [
        "absensi",
        "nilai",
        "nilai_kelompok",
        "kelompok",
        "sesi",
        "reset_requests",
        "hasil_ulangan",
    ];

    for (const tbl of tables) {
        const { error } = await supabase
            .from(tbl)
            .delete()
            .in("id_kelas", kelasIds);
        if (error) throw error;
    }
}
