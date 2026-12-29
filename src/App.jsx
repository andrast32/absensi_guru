import { useState, useEffect, useRef, useMemo } from "react";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { Bell, Settings, ShieldAlert, Trash2 } from "lucide-react";

import { KELAS_CACHE_TTL_MS } from "./lib/constants";
import {
    getLocalDateStr,
    normalizeDateKey,
    formatJamDisplay,
    escapeHtml,
    parseTugasAndKelompok,
    safeNum,
    exportToExcel,
    exportNilaiToExcel,
    playNotifBeep,
} from "./utils/formatters";

import {
    loginGuru,
    logoutGuru,
    getSession,
    onAuthStateChange,
    updateGuruProfile,
    updateGuruPassword,
} from "./services/authService";
import {
    getKelas,
    addKelas,
    updateKelas,
    deleteKelas,
    getSiswa,
    addSiswa,
    addSiswaBulk,
    updateSiswa,
    deleteSiswa,
} from "./services/kelasService";
import {
    updateTokenSesi,
    unlockDeviceSesi,
    endSesiDanTandaiTidakHadir,
    getAbsensi,
    updateStatusAbsen,
    getResetRequests,
    approveResetRequest,
    rejectResetRequest,
    resetDataExceptSiswa,
} from "./services/absensiService";
import {
    getNilai,
    addNilai,
    getKelompok,
    saveKelompokBulk,
    deleteTugasKelompok,
    getNilaiKelompok,
    addNilaiKelompok,
} from "./services/nilaiService";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import KelasPickerModal from "./components/layout/KelasPickerModal";

import LoginPage from "./pages/LoginPage";
import Home from "./pages/Home";
import KelasSiswa from "./pages/KelasSiswa";
import Kelompok from "./pages/Kelompok";
import Leaderboard from "./pages/Leaderboard";
import Riwayat from "./pages/Riwayat";
import RequestReset from "./pages/RequestReset";
import UlanganTab from "./pages/Ulangan";

export default function App() {
    const [authReady, setAuthReady] = useState(false);
    const [isAuth, setIsAuth] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    const [email, setEmail] = useState(
        () => localStorage.getItem("guru_remember_email") || "",
    );
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(
        () => localStorage.getItem("guru_remember") === "true",
    );
    const [loginError, setLoginError] = useState("");

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [kelasPickerOpen, setKelasPickerOpen] = useState(false);
    const [kelasSearch, setKelasSearch] = useState("");

    const [activeTab, setActiveTab] = useState("dashboard");
    const [daftarKelas, setDaftarKelas] = useState([]);
    const [selectedKelas, setSelectedKelas] = useState(
        () => localStorage.getItem("guru_selected_kelas") || "",
    );
    const [daftarSiswa, setDaftarSiswa] = useState([]);
    const [absenHariIni, setAbsenHariIni] = useState([]);
    const [notifToast, setNotifToast] = useState(null);

    const [browserNotifEnabled, setBrowserNotifEnabled] = useState(
        () =>
            typeof Notification !== "undefined" &&
            Notification.permission === "granted",
    );

    const [resetRequests, setResetRequests] = useState([]);
    const [loadingResetReqs, setLoadingResetReqs] = useState(false);
    const [resetFetchError, setResetFetchError] = useState("");
    const [processingReqId, setProcessingReqId] = useState("");
    const prevPendingReqCountRef = useRef(0);
    const hasLoadedResetOnceRef = useRef(false);

    const [sessionId, setSessionId] = useState("");
    const [qrPayload, setQrPayload] = useState("");
    const [qrSecondsLeft, setQrSecondsLeft] = useState(15 * 60);
    const [sesiSecondsLeft, setSesiSecondsLeft] = useState(90 * 60);
    const [syncing, setSyncing] = useState(false);
    const [sesiAktif, setSesiAktif] = useState(false);
    const [sesiEndedToday, setSesiEndedToday] = useState(false);

    const [newKelasNama, setNewKelasNama] = useState("");
    const [newTahunAjaran, setNewTahunAjaran] = useState("2026/2027");
    const [newNis, setNewNis] = useState("");
    const [newNamaSiswa, setNewNamaSiswa] = useState("");

    const todayStr = getLocalDateStr();
    const [filterTanggal, setFilterTanggal] = useState(todayStr);
    const [rekapData, setRekapData] = useState([]);
    const [pendingStatusChanges, setPendingStatusChanges] = useState({});
    const [lockedAbsenKeys, setLockedAbsenKeys] = useState(() => {
        try {
            const parsed = JSON.parse(
                localStorage.getItem("guru_locked_absen") || "[]",
            );
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });
    const [savingStatus, setSavingStatus] = useState(false);
    const [rekapBulan, setRekapBulan] = useState(todayStr.slice(0, 7));
    const [rekapSemester, setRekapSemester] = useState("ganjil");
    const [rekapTahun, setRekapTahun] = useState(todayStr.slice(0, 4));

    const [nilaiList, setNilaiList] = useState([]);
    const [searchSiswaNilai, setSearchSiswaNilai] = useState("");
    const [rankScope, setRankScope] = useState("kelas");

    const [ukuranKelompok, setUkuranKelompok] = useState(null);
    const [namaTugasKelompok, setNamaTugasKelompok] = useState("");
    const [kelompokList, setKelompokList] = useState([]);
    const [kelompokDraft, setKelompokDraft] = useState([]);
    const [nilaiKelompokList, setNilaiKelompokList] = useState([]);
    const [selectedTugasMenu, setSelectedTugasMenu] = useState(null);
    const [wheelAngle, setWheelAngle] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);

    const sessionRef = useRef("");
    const prevCountRef = useRef(0);
    const toastTimeoutRef = useRef(null);
    const kelasCacheRef = useRef({});
    const kelasReqSeqRef = useRef(0);
    const kelompokCacheRef = useRef({});

    useEffect(() => {
        getSession()
            .then((session) => {
                const u = session?.user || null;
                setIsAuth(Boolean(session));
                setCurrentUser(u);
            })
            .catch(() => {
                setIsAuth(false);
                setCurrentUser(null);
            })
            .finally(() => setAuthReady(true));

        const unsubscribe = onAuthStateChange((session) => {
            const u = session?.user || null;
            setIsAuth(Boolean(session));
            setCurrentUser(u);
        });
        return unsubscribe;
    }, []);

    const kelasAktifObj = useMemo(
        () =>
            daftarKelas.find(
                (k) => String(k.id_kelas) === String(selectedKelas),
            ),
        [daftarKelas, selectedKelas],
    );

    const filteredKelasPicker = useMemo(() => {
        const q = kelasSearch.trim().toLowerCase();
        if (!q) return daftarKelas;
        return daftarKelas.filter(
            (k) =>
                String(k.nama_kelas || "")
                    .toLowerCase()
                    .includes(q) ||
                String(k.tahun_ajaran || "")
                    .toLowerCase()
                    .includes(q),
        );
    }, [daftarKelas, kelasSearch]);

    const siswaById = useMemo(
        () =>
            Object.fromEntries(daftarSiswa.map((s) => [String(s.id_siswa), s])),
        [daftarSiswa],
    );

    const pendingResetCount = useMemo(
        () =>
            resetRequests.filter(
                (r) => String(r.status || "").toUpperCase() === "PENDING",
            ).length,
        [resetRequests],
    );

    function showToast(msg) {
        setNotifToast(msg);
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        toastTimeoutRef.current = setTimeout(() => setNotifToast(null), 6000);
    }

    async function requestBrowserNotifPermission() {
        if (typeof Notification === "undefined") {
            Swal.fire({
                icon: "info",
                title: "Browser tidak mendukung notifikasi",
            });
            return;
        }
        const perm = await Notification.requestPermission();
        const granted = perm === "granted";
        setBrowserNotifEnabled(granted);
        if (granted) {
            showToast("Notifikasi browser aktif untuk request reset!");
        }
    }

    function notifyNewResetRequest(diffCount, latestReq) {
        playNotifBeep();
        showToast(
            latestReq?.nama_siswa
                ? `Request reset baru dari ${latestReq.nama_siswa}! Klik untuk buka.`
                : `${diffCount} request reset perangkat baru masuk!`,
        );

        if (
            typeof Notification !== "undefined" &&
            Notification.permission === "granted"
        ) {
            try {
                const n = new Notification(
                    "Portal Guru · Request Reset Perangkat",
                    {
                        body: latestReq?.nama_siswa
                            ? `${latestReq.nama_siswa} (${latestReq.id_kelas || "-"}) meminta reset HP.`
                            : "Ada permintaan reset perangkat baru dari siswa.",
                        tag: "reset-request-notif",
                    },
                );
                n.onclick = () => {
                    window.focus();
                    setActiveTab("reset_requests");
                    n.close();
                };
            } catch {}
        }
    }

    useEffect(() => {
        return () => {
            if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        };
    }, []);

    useEffect(() => {
        if (!kelasPickerOpen) return;
        const onKey = (e) => {
            if (e.key === "Escape") setKelasPickerOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [kelasPickerOpen]);

    useEffect(() => {
        if (selectedKelas)
            localStorage.setItem("guru_selected_kelas", selectedKelas);
    }, [selectedKelas]);

    useEffect(() => {
        if (!isAuth) return;
        loadKelas();
        loadResetRequests(false);
    }, [isAuth]);

    useEffect(() => {
        if (!isAuth) return undefined;
        const timer = setInterval(() => {
            if (!document.hidden) loadResetRequests(true);
        }, 8000);
        return () => clearInterval(timer);
    }, [isAuth]);

    async function loadResetRequests(silent = false) {
        if (!silent) setLoadingResetReqs(true);
        try {
            const list = await getResetRequests();
            const pendingList = list.filter(
                (r) => String(r.status || "").toUpperCase() === "PENDING",
            );
            const pendingNow = pendingList.length;

            if (
                silent &&
                hasLoadedResetOnceRef.current &&
                pendingNow > prevPendingReqCountRef.current
            ) {
                notifyNewResetRequest(
                    pendingNow - prevPendingReqCountRef.current,
                    pendingList[0],
                );
            }

            hasLoadedResetOnceRef.current = true;
            prevPendingReqCountRef.current = pendingNow;
            setResetRequests(list);
            setResetFetchError("");
        } catch (err) {
            setResetFetchError(
                err?.message || "Gagal mengambil data request reset.",
            );
            if (!silent) setResetRequests([]);
        } finally {
            if (!silent) setLoadingResetReqs(false);
        }
    }

    async function handleApproveReset(req) {
        const ok = await Swal.fire({
            title: `Setujui Reset untuk ${req.nama_siswa || "Siswa"}?`,
            html: `<div class="text-left text-xs space-y-1">
        <p><b>Perangkat:</b> ${escapeHtml(req.device_label || "-")}</p>
        <p><b>Kelas:</b> ${escapeHtml(req.id_kelas || "-")}</p>
      </div>`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Ya, Setujui",
            cancelButtonText: "Batal",
            confirmButtonColor: "#059669",
        });
        if (!ok.isConfirmed) return;

        setProcessingReqId(String(req.request_id));
        try {
            await approveResetRequest(req.request_id);
            await loadResetRequests(true);
            Swal.fire({
                icon: "success",
                title: "Request Disetujui!",
                timer: 1300,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal menyetujui",
                text: err?.message || "Coba lagi.",
            });
        } finally {
            setProcessingReqId("");
        }
    }

    async function handleRejectReset(req) {
        const { value: note, isConfirmed } = await Swal.fire({
            title: `Tolak Request ${req.nama_siswa || "Siswa"}?`,
            input: "text",
            inputPlaceholder: "Alasan penolakan (opsional)",
            showCancelButton: true,
            confirmButtonText: "Tolak",
            cancelButtonText: "Batal",
            confirmButtonColor: "#e11d48",
        });
        if (!isConfirmed) return;

        setProcessingReqId(String(req.request_id));
        try {
            await rejectResetRequest(req.request_id, String(note || "").trim());
            await loadResetRequests(true);
            Swal.fire({
                icon: "info",
                title: "Request Ditolak",
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal menolak",
                text: err?.message || "Coba lagi.",
            });
        } finally {
            setProcessingReqId("");
        }
    }

    async function loadKelas() {
        try {
            const list = await getKelas();
            setDaftarKelas(list);
            if (list.length > 0) {
                const saved = localStorage.getItem("guru_selected_kelas");
                const exists = list.some(
                    (k) => String(k.id_kelas) === String(saved),
                );
                if (saved && exists) setSelectedKelas(String(saved));
                else setSelectedKelas(String(list[0].id_kelas));
            } else {
                setSelectedKelas("");
                setDaftarSiswa([]);
                setAbsenHariIni([]);
                setRekapData([]);
                setNilaiList([]);
                setKelompokList([]);
                setNilaiKelompokList([]);
            }
        } catch (err) {
            console.error("Gagal memuat kelas:", err);
        }
    }

    function invalidateKelasCache(kelasId) {
        Object.keys(kelasCacheRef.current).forEach((key) => {
            if (!kelasId || key.startsWith(`${kelasId}__`)) {
                delete kelasCacheRef.current[key];
            }
        });
    }

    async function loadSiswaDanLive(kelasId, { force = false } = {}) {
        if (!kelasId) return;
        const seq = ++kelasReqSeqRef.current;
        const cacheKey = `${kelasId}__${todayStr}`;
        const cached = kelasCacheRef.current[cacheKey];
        const now = Date.now();

        if (!force && cached && now - cached.ts < KELAS_CACHE_TTL_MS) {
            setDaftarSiswa(cached.siswa);
            setAbsenHariIni(cached.absen);
            prevCountRef.current = cached.absen.length;
            if (now - cached.ts < 12000) return;
        }

        try {
            const [listSiswa, listAbsen] = await Promise.all([
                getSiswa(kelasId),
                getAbsensi({ id_kelas: kelasId, tanggal: todayStr }),
            ]);
            if (seq !== kelasReqSeqRef.current) return;

            kelasCacheRef.current[cacheKey] = {
                ts: Date.now(),
                siswa: listSiswa,
                absen: listAbsen,
            };
            setDaftarSiswa(listSiswa);
            setAbsenHariIni(listAbsen);
            prevCountRef.current = listAbsen.length;
        } catch (err) {
            console.error("Gagal memuat siswa/absensi:", err);
        }
    }

    useEffect(() => {
        if (!isAuth || !selectedKelas || daftarKelas.length === 0) return;
        loadSiswaDanLive(selectedKelas);

        const savedKey = `guru_sesi_${selectedKelas}`;
        const savedRaw = localStorage.getItem(savedKey);
        if (savedRaw) {
            try {
                const s = JSON.parse(savedRaw);
                const now = Date.now();
                if (s.tanggal === todayStr) {
                    if (s.ended || !s.sesiAktif || s.sesiRemainingSec <= 0) {
                        sessionRef.current = "";
                        setSessionId("");
                        setSesiAktif(false);
                        setSesiEndedToday(true);
                        setQrPayload("");
                        setSesiSecondsLeft(0);
                        return;
                    }

                    sessionRef.current = s.sessionId;
                    setSessionId(s.sessionId);
                    setSesiAktif(true);
                    setSesiEndedToday(false);
                    setSesiSecondsLeft(s.sesiRemainingSec);
                    if (s.qrExp > now && s.qrPayload) {
                        setQrPayload(s.qrPayload);
                        setQrSecondsLeft(
                            Math.max(1, Math.floor((s.qrExp - now) / 1000)),
                        );
                    } else {
                        syncSesiQR(selectedKelas, false);
                    }
                    return;
                }
            } catch {}
        }

        sessionRef.current = "";
        setSessionId("");
        setSesiAktif(false);
        setSesiEndedToday(false);
        setQrPayload("");
        setSesiSecondsLeft(90 * 60);
        setQrSecondsLeft(15 * 60);
    }, [selectedKelas, isAuth, daftarKelas.length, todayStr]);

    async function loadKelompokDanNilai(kelasId, { force = false } = {}) {
        if (!kelasId) return;
        const cached = kelompokCacheRef.current[kelasId];
        const now = Date.now();
        if (!force && cached && now - cached.ts < KELAS_CACHE_TTL_MS) {
            setKelompokList(cached.klp);
            setNilaiKelompokList(cached.nKlp);
            if (now - cached.ts < 12000) return;
        }
        try {
            const [klp, nKlp] = await Promise.all([
                getKelompok(kelasId),
                getNilaiKelompok(kelasId),
            ]);
            kelompokCacheRef.current[kelasId] = {
                ts: Date.now(),
                klp,
                nKlp,
            };
            setKelompokList(klp);
            setNilaiKelompokList(nKlp);
        } catch (err) {
            console.error("Gagal memuat kelompok:", err);
        }
    }

    useEffect(() => {
        if (!isAuth || !selectedKelas || activeTab !== "kelompok") return;
        setUkuranKelompok(null);
        setNamaTugasKelompok("");
        setKelompokDraft([]);
        setSelectedTugasMenu(null);
        loadKelompokDanNilai(selectedKelas);
    }, [isAuth, selectedKelas, activeTab]);

    useEffect(() => {
        if (isAuth && activeTab === "reset_requests") {
            loadResetRequests(false);
        }
    }, [isAuth, activeTab]);

    function formatRekapForExcel(rows) {
        const namaKelas = kelasAktifObj?.nama_kelas || selectedKelas;
        const uniqueDates = Array.from(
            new Set(
                rows.map((r) => normalizeDateKey(r.tanggal)).filter(Boolean),
            ),
        ).sort();

        if (uniqueDates.length === 0) return [];

        const recordMap = {};
        rows.forEach((r) => {
            recordMap[`${normalizeDateKey(r.tanggal)}__${String(r.id_siswa)}`] =
                r;
        });

        const formatted = [];
        uniqueDates.forEach((tgl) => {
            const sudahLewat = tgl < todayStr;
            daftarSiswa.forEach((s) => {
                const rec = recordMap[`${tgl}__${String(s.id_siswa)}`];
                if (rec) {
                    formatted.push({
                        NIS: s.nis || "-",
                        "Nama Lengkap": s.nama_siswa || rec.nama_siswa || "-",
                        Kelas: namaKelas,
                        Tanggal: tgl,
                        "Status Kehadiran": rec.status || "HADIR",
                    });
                } else if (sudahLewat) {
                    formatted.push({
                        NIS: s.nis || "-",
                        "Nama Lengkap": s.nama_siswa || "-",
                        Kelas: namaKelas,
                        Tanggal: tgl,
                        "Status Kehadiran": "TIDAK HADIR",
                    });
                }
            });

            rows.filter(
                (r) =>
                    normalizeDateKey(r.tanggal) === tgl &&
                    !siswaById[String(r.id_siswa)],
            ).forEach((r) => {
                formatted.push({
                    NIS: "-",
                    "Nama Lengkap": r.nama_siswa || "-",
                    Kelas: namaKelas,
                    Tanggal: tgl,
                    "Status Kehadiran": r.status || "HADIR",
                });
            });
        });

        return formatted;
    }

    async function syncSesiQR(kelasId, forceReset = false) {
        const kelasObj = daftarKelas.find(
            (k) => String(k.id_kelas) === String(kelasId),
        );
        if (!kelasObj) return;

        setSyncing(true);
        try {
            const nowMs = Date.now();
            const activeSession =
                forceReset || !sessionRef.current
                    ? `SES-${kelasId}-${nowMs}`
                    : sessionRef.current;

            const tokenKode = Math.random()
                .toString(36)
                .substring(2, 8)
                .toUpperCase();
            const expiredAt = nowMs + 15 * 60 * 1000;

            let remainingSec = 90 * 60;
            if (!forceReset) {
                try {
                    const prev = JSON.parse(
                        localStorage.getItem(`guru_sesi_${kelasId}`) || "{}",
                    );
                    if (
                        prev.tanggal === todayStr &&
                        prev.sesiRemainingSec > 0
                    ) {
                        remainingSec = prev.sesiRemainingSec;
                    }
                } catch {}
            }

            await updateTokenSesi({
                id_kelas: kelasId,
                session_id: activeSession,
                token_kode: tokenKode,
                expired_at: expiredAt,
                status: "AKTIF",
                unlock_key: forceReset ? String(nowMs) : undefined,
            });

            const payloadStr = JSON.stringify({
                id_kelas: kelasId,
                nama_kelas: kelasObj.nama_kelas,
                session_id: activeSession,
                token_kode: tokenKode,
                exp: expiredAt,
            });

            localStorage.setItem(
                `guru_sesi_${kelasId}`,
                JSON.stringify({
                    tanggal: todayStr,
                    sessionId: activeSession,
                    qrPayload: payloadStr,
                    qrExp: expiredAt,
                    sesiRemainingSec: remainingSec,
                    sesiAktif: true,
                    ended: false,
                }),
            );

            sessionRef.current = activeSession;
            setSessionId(activeSession);
            setSesiAktif(true);
            setSesiEndedToday(false);
            setQrPayload(payloadStr);
            setQrSecondsLeft(15 * 60);
            setSesiSecondsLeft(remainingSec);
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal menyinkronkan QR",
                text: err?.message || "Coba lagi.",
            });
        } finally {
            setSyncing(false);
        }
    }

    async function handleBukaKunciPerangkat() {
        if (!selectedKelas) return;
        try {
            await unlockDeviceSesi(selectedKelas);
            Swal.fire({
                icon: "success",
                title: "Kunci Perangkat Dibuka!",
                text: "QR Code tetap sama. HP yang sebelumnya terkunci sekarang bisa scan ulang.",
                timer: 2000,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal membuka kunci",
                text: err?.message || "Coba lagi.",
            });
        }
    }

    async function handleAkhiriKelas() {
        if (!selectedKelas) return;
        const res = await Swal.fire({
            title: "Akhiri Kelas Sekarang?",
            text: "QR Code dinonaktifkan dan semua siswa yang belum absen hari ini akan otomatis tercatat TIDAK HADIR.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Ya, Akhiri Kelas",
            cancelButtonText: "Batal",
            confirmButtonColor: "#e11d48",
        });
        if (!res.isConfirmed) return;

        try {
            await endSesiDanTandaiTidakHadir(selectedKelas, todayStr);
            localStorage.setItem(
                `guru_sesi_${selectedKelas}`,
                JSON.stringify({
                    tanggal: todayStr,
                    sesiAktif: false,
                    ended: true,
                    sesiRemainingSec: 0,
                }),
            );
            setSesiAktif(false);
            setSesiEndedToday(true);
            setQrPayload("");
            setSesiSecondsLeft(0);
            invalidateKelasCache(selectedKelas);
            await loadSiswaDanLive(selectedKelas, { force: true });
            Swal.fire({
                icon: "success",
                title: "Kelas Diakhiri",
                text: "Siswa yang belum absen otomatis ditandai TIDAK HADIR.",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal mengakhiri sesi",
                text: err?.message || "Coba lagi.",
            });
        }
    }

    useEffect(() => {
        if (
            !isAuth ||
            !selectedKelas ||
            activeTab !== "dashboard" ||
            !sesiAktif
        )
            return;
        const interval = setInterval(() => {
            setSesiSecondsLeft((prev) => {
                const next = prev - 1;
                if (next <= 0) {
                    endSesiDanTandaiTidakHadir(selectedKelas, todayStr);
                    localStorage.setItem(
                        `guru_sesi_${selectedKelas}`,
                        JSON.stringify({
                            tanggal: todayStr,
                            sesiAktif: false,
                            ended: true,
                            sesiRemainingSec: 0,
                        }),
                    );
                    setSesiAktif(false);
                    setSesiEndedToday(true);
                    setQrPayload("");
                    invalidateKelasCache(selectedKelas);
                    loadSiswaDanLive(selectedKelas, { force: true });
                    return 0;
                }

                try {
                    const key = `guru_sesi_${selectedKelas}`;
                    const saved = JSON.parse(localStorage.getItem(key) || "{}");
                    saved.sesiRemainingSec = next;
                    saved.tanggal = todayStr;
                    saved.ended = false;
                    localStorage.setItem(key, JSON.stringify(saved));
                } catch {}

                return next;
            });
            setQrSecondsLeft((prev) => {
                if (prev <= 1) {
                    syncSesiQR(selectedKelas, false);
                    return 15 * 60;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [isAuth, selectedKelas, activeTab, daftarKelas, sesiAktif, todayStr]);

    useEffect(() => {
        if (!isAuth || !selectedKelas) return;
        const poll = setInterval(async () => {
            if (document.hidden) return;
            try {
                const list = await getAbsensi({
                    id_kelas: selectedKelas,
                    tanggal: todayStr,
                });
                if (list.length > prevCountRef.current) {
                    const terbaru = list[list.length - 1];
                    playNotifBeep();
                    showToast(
                        `${terbaru.nama_siswa} baru saja absen (${formatJamDisplay(
                            terbaru.jam,
                        )})`,
                    );
                }
                prevCountRef.current = list.length;
                setAbsenHariIni(list);
            } catch {}
        }, 8000);
        return () => clearInterval(poll);
    }, [isAuth, selectedKelas, todayStr]);

    useEffect(() => {
        if (!isAuth || !selectedKelas || activeTab !== "rekap") return;
        setPendingStatusChanges({});
        loadRekapTanggal();
    }, [isAuth, selectedKelas, filterTanggal, activeTab]);

    async function loadRekapTanggal() {
        try {
            const d = await getAbsensi({
                id_kelas: selectedKelas,
                tanggal: filterTanggal,
            });
            setRekapData(d);
        } catch {
            setRekapData([]);
        }
    }

    useEffect(() => {
        if (!isAuth || activeTab !== "rank") return;
        loadNilai();
    }, [isAuth, activeTab, selectedKelas, rankScope]);

    async function loadNilai() {
        try {
            const data = await getNilai(
                rankScope === "semua" ? "ALL" : selectedKelas,
            );
            setNilaiList(data);
        } catch {
            setNilaiList([]);
        }
    }

    function handleDraftStatusChange(row, newStatus) {
        const origStatus = String(row.status || "HADIR").toUpperCase();
        const rowTgl = normalizeDateKey(row.tanggal, filterTanggal);
        const lockKey = `${selectedKelas}__${String(row.id_siswa)}__${rowTgl}`;
        if (origStatus === "HADIR" || lockedAbsenKeys.includes(lockKey)) return;

        const key = `${String(row.id_siswa)}__${rowTgl}`;
        setPendingStatusChanges((prev) => {
            const next = { ...prev };
            if (newStatus === origStatus) delete next[key];
            else {
                next[key] = {
                    id_siswa: row.id_siswa,
                    nama_siswa: row.nama_siswa,
                    tanggal: rowTgl,
                    status: newStatus,
                };
            }
            return next;
        });
    }

    async function handleSaveAllStatusChanges() {
        const changes = Object.values(pendingStatusChanges);
        if (changes.length === 0) return;

        setSavingStatus(true);
        try {
            const savedKeys = [];
            for (const c of changes) {
                await updateStatusAbsen({
                    id_kelas: selectedKelas,
                    id_siswa: c.id_siswa,
                    tanggal: c.tanggal,
                    status: c.status,
                });
                savedKeys.push(
                    `${selectedKelas}__${String(c.id_siswa)}__${c.tanggal}`,
                );
            }

            const newLocked = Array.from(
                new Set([...lockedAbsenKeys, ...savedKeys]),
            );
            setLockedAbsenKeys(newLocked);
            localStorage.setItem(
                "guru_locked_absen",
                JSON.stringify(newLocked),
            );
            setPendingStatusChanges({});
            await loadRekapTanggal();
            invalidateKelasCache(selectedKelas);
            await loadSiswaDanLive(selectedKelas, { force: true });

            Swal.fire({
                icon: "success",
                title: `${changes.length} perubahan berhasil disimpan & dikunci!`,
                timer: 1400,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal menyimpan",
                text: err?.message || "Coba lagi.",
            });
        } finally {
            setSavingStatus(false);
        }
    }

    function handleDownloadTemplate() {
        const ws = XLSX.utils.json_to_sheet([
            { nis: "1001", nama_siswa: "Budi Santoso" },
            { nis: "1002", nama_siswa: "Siti Aminah" },
        ]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Template_Siswa");
        XLSX.writeFile(
            wb,
            `Template_Siswa_${kelasAktifObj?.nama_kelas || "Kelas"}.xlsx`,
        );
    }

    async function handleImportExcel(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = "";
        try {
            const buffer = await file.arrayBuffer();
            const wb = XLSX.read(buffer, { type: "array" });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const rawRows = XLSX.utils.sheet_to_json(ws, { defval: "" });
            const siswaList = rawRows
                .map((row) => {
                    const keys = Object.keys(row);
                    const nisKey = keys.find((k) =>
                        k.toLowerCase().includes("nis"),
                    );
                    const namaKey = keys.find(
                        (k) =>
                            k.toLowerCase().includes("nama") ||
                            k.toLowerCase().includes("name"),
                    );
                    return {
                        nis: String(nisKey ? row[nisKey] : "").trim(),
                        nama_siswa: String(namaKey ? row[namaKey] : "").trim(),
                    };
                })
                .filter((s) => s.nama_siswa !== "");

            if (siswaList.length === 0) {
                Swal.fire({
                    icon: "error",
                    title: "Format tidak terbaca",
                    text: "Pastikan ada kolom 'nis' dan 'nama_siswa'.",
                });
                return;
            }

            const confirm = await Swal.fire({
                title: `Import ${siswaList.length} siswa?`,
                text: `Semua siswa akan masuk ke kelas ${
                    kelasAktifObj?.nama_kelas || selectedKelas
                }`,
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Ya, Import!",
                confirmButtonColor: "#059669",
            });
            if (!confirm.isConfirmed) return;

            Swal.fire({
                title: "Mengimport data...",
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading(),
            });
            await addSiswaBulk(selectedKelas, siswaList);
            invalidateKelasCache(selectedKelas);
            await loadSiswaDanLive(selectedKelas, { force: true });
            Swal.fire({
                icon: "success",
                title: `${siswaList.length} siswa berhasil diimport!`,
                timer: 1500,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal membaca/import Excel",
                text: err.message,
            });
        }
    }

    async function handleAddKelas(e) {
        e.preventDefault();
        try {
            await addKelas({
                nama_kelas: newKelasNama.trim(),
                tahun_ajaran: newTahunAjaran.trim(),
            });
            setNewKelasNama("");
            await loadKelas();
            Swal.fire({
                icon: "success",
                title: "Kelas ditambahkan!",
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal tambah kelas",
                text: err.message,
            });
        }
    }

    async function handleEditKelas(k) {
        const { value: formValues } = await Swal.fire({
            title: "Edit Kelas",
            html: `
        <div class="text-left space-y-3 mt-2">
          <div>
            <label class="text-xs font-semibold text-slate-600">Nama Kelas</label>
            <input id="swal-nama-kelas" class="swal2-input !m-0 !mt-1 !w-full !text-sm" value="${escapeHtml(
                k.nama_kelas,
            )}" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-600">Tahun Ajaran</label>
            <input id="swal-tahun-ajaran" class="swal2-input !m-0 !mt-1 !w-full !text-sm" value="${escapeHtml(
                k.tahun_ajaran,
            )}" />
          </div>
        </div>
      `,
            showCancelButton: true,
            confirmButtonText: "Simpan",
            confirmButtonColor: "#92400e",
            preConfirm: () => {
                const nama = document
                    .getElementById("swal-nama-kelas")
                    .value.trim();
                const tahun = document
                    .getElementById("swal-tahun-ajaran")
                    .value.trim();
                if (!nama || !tahun)
                    return Swal.showValidationMessage("Wajib diisi!");
                return { nama_kelas: nama, tahun_ajaran: tahun };
            },
        });
        if (formValues) {
            try {
                await updateKelas(k.id_kelas, formValues);
                await loadKelas();
                Swal.fire({
                    icon: "success",
                    title: "Kelas diperbarui!",
                    timer: 1200,
                    showConfirmButton: false,
                });
            } catch (err) {
                Swal.fire({
                    icon: "error",
                    title: "Gagal update kelas",
                    text: err.message,
                });
            }
        }
    }

    async function handleDeleteKelas(k) {
        const result = await Swal.fire({
            title: `Hapus ${k.nama_kelas}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e11d48",
            confirmButtonText: "Ya, hapus!",
        });
        if (result.isConfirmed) {
            try {
                await deleteKelas(k.id_kelas);
                invalidateKelasCache(k.id_kelas);
                if (String(selectedKelas) === String(k.id_kelas))
                    setSelectedKelas("");
                await loadKelas();
                Swal.fire({
                    icon: "success",
                    title: "Kelas dihapus",
                    timer: 1200,
                    showConfirmButton: false,
                });
            } catch (err) {
                Swal.fire({
                    icon: "error",
                    title: "Gagal hapus kelas",
                    text: err.message,
                });
            }
        }
    }

    async function handleAddSiswa(e) {
        e.preventDefault();
        try {
            await addSiswa({
                id_kelas: selectedKelas,
                nis: newNis.trim(),
                nama_siswa: newNamaSiswa.trim(),
            });
            setNewNis("");
            setNewNamaSiswa("");
            invalidateKelasCache(selectedKelas);
            await loadSiswaDanLive(selectedKelas, { force: true });
            Swal.fire({
                icon: "success",
                title: "Siswa ditambahkan!",
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal tambah siswa",
                text: err.message,
            });
        }
    }

    async function handleEditSiswa(s) {
        const { value: formValues } = await Swal.fire({
            title: "Edit Siswa",
            html: `
        <div class="text-left space-y-3 mt-2">
          <div>
            <label class="text-xs font-semibold text-slate-600">NIS</label>
            <input id="swal-nis" class="swal2-input !m-0 !mt-1 !w-full !text-sm" value="${escapeHtml(
                s.nis,
            )}" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-600">Nama Lengkap</label>
            <input id="swal-nama-siswa" class="swal2-input !m-0 !mt-1 !w-full !text-sm" value="${escapeHtml(
                s.nama_siswa,
            )}" />
          </div>
        </div>
      `,
            showCancelButton: true,
            confirmButtonText: "Simpan",
            confirmButtonColor: "#92400e",
            preConfirm: () => {
                const nis = document.getElementById("swal-nis").value.trim();
                const nama = document
                    .getElementById("swal-nama-siswa")
                    .value.trim();
                if (!nis || !nama)
                    return Swal.showValidationMessage("Wajib diisi!");
                return { nis, nama_siswa: nama };
            },
        });
        if (formValues) {
            try {
                await updateSiswa(s.id_siswa, formValues);
                invalidateKelasCache(selectedKelas);
                await loadSiswaDanLive(selectedKelas, { force: true });
                Swal.fire({
                    icon: "success",
                    title: "Siswa diperbarui!",
                    timer: 1200,
                    showConfirmButton: false,
                });
            } catch (err) {
                Swal.fire({
                    icon: "error",
                    title: "Gagal update siswa",
                    text: err.message,
                });
            }
        }
    }

    async function handleDeleteSiswa(s) {
        const result = await Swal.fire({
            title: `Hapus ${s.nama_siswa}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e11d48",
            confirmButtonText: "Ya, hapus!",
        });
        if (result.isConfirmed) {
            try {
                await deleteSiswa(s.id_siswa);
                invalidateKelasCache(selectedKelas);
                await loadSiswaDanLive(selectedKelas, { force: true });
                Swal.fire({
                    icon: "success",
                    title: "Siswa dihapus",
                    timer: 1200,
                    showConfirmButton: false,
                });
            } catch (err) {
                Swal.fire({
                    icon: "error",
                    title: "Gagal hapus siswa",
                    text: err.message,
                });
            }
        }
    }

    async function handleInputNilai(s) {
        const { value: formValues } = await Swal.fire({
            title: `Nilai untuk ${s.nama_siswa}`,
            html: `
        <div class="text-left space-y-3 mt-2">
          <div>
            <label class="text-xs font-semibold text-slate-600">Nilai (0 - 100)</label>
            <input id="swal-nilai" type="number" min="0" max="100" class="swal2-input !m-0 !mt-1 !w-full !text-sm" placeholder="Contoh: 90" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-600">Keterangan Tugas</label>
            <input id="swal-ket" type="text" class="swal2-input !m-0 !mt-1 !w-full !text-sm" value="Tugas Individu" />
          </div>
        </div>
      `,
            showCancelButton: true,
            confirmButtonText: "Simpan Nilai",
            confirmButtonColor: "#92400e",
            preConfirm: () => {
                const nilai = document.getElementById("swal-nilai").value;
                const ket = document.getElementById("swal-ket").value.trim();
                if (nilai === "" || isNaN(nilai) || Number(nilai) < 0) {
                    return Swal.showValidationMessage(
                        "Masukkan angka nilai yang valid!",
                    );
                }
                return {
                    nilai: Number(nilai),
                    keterangan: ket || "Tugas Individu",
                };
            },
        });
        if (formValues) {
            try {
                await addNilai({
                    tanggal: todayStr,
                    id_kelas: selectedKelas,
                    id_siswa: s.id_siswa,
                    nama_siswa: s.nama_siswa,
                    nilai: formValues.nilai,
                    keterangan: formValues.keterangan,
                });
                await loadNilai();
                Swal.fire({
                    icon: "success",
                    title: `${s.nama_siswa}: ${formValues.nilai}`,
                    timer: 1200,
                    showConfirmButton: false,
                });
            } catch (err) {
                Swal.fire({
                    icon: "error",
                    title: "Gagal simpan nilai",
                    text: err.message,
                });
            }
        }
    }

    async function handleTanyaUkuranKelompok() {
        if (daftarSiswa.length < 2) {
            Swal.fire({
                icon: "warning",
                title: "Siswa kurang!",
                text: "Minimal ada 2 siswa.",
            });
            return;
        }
        const { value: formValues } = await Swal.fire({
            title: "Buat Kelompok Tugas",
            html: `
        <div class="text-left space-y-3 mt-2">
          <div>
            <label class="text-xs font-semibold text-slate-600">Nama Tugas</label>
            <input id="swal-klp-tugas" type="text" class="swal2-input !m-0 !mt-1 !w-full !text-sm" placeholder="Contoh: Tugas 1 Presentasi HTML" value="${escapeHtml(
                namaTugasKelompok,
            )}" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-600">Jumlah Anggota per Kelompok</label>
            <input id="swal-klp-size" type="number" placeholder="Contoh: 2" min="2" max="${
                daftarSiswa.length
            }" class="swal2-input !m-0 !mt-1 !w-full !text-sm" value="${
                ukuranKelompok
            }" />
          </div>
        </div>
      `,
            showCancelButton: true,
            confirmButtonText: "Lanjut ke Spinner",
            confirmButtonColor: "#92400e",
            preConfirm: () => {
                const tugas = document
                    .getElementById("swal-klp-tugas")
                    .value.trim();
                const n = Number(
                    document.getElementById("swal-klp-size").value,
                );
                if (!tugas)
                    return Swal.showValidationMessage(
                        "Nama tugas wajib diisi!",
                    );
                if (!n || n < 2 || n > daftarSiswa.length)
                    return Swal.showValidationMessage(
                        `Antara 2 sampai ${daftarSiswa.length} orang!`,
                    );
                return { tugas, size: n };
            },
        });
        if (formValues) {
            setNamaTugasKelompok(formValues.tugas);
            setUkuranKelompok(formValues.size);
        }
    }

    function handleSpinAll() {
        if (
            isSpinning ||
            !ukuranKelompok ||
            !namaTugasKelompok ||
            daftarSiswa.length === 0
        )
            return;
        setIsSpinning(true);
        setWheelAngle(
            (prev) => prev + 360 * 5 + Math.floor(Math.random() * 360),
        );
        setTimeout(() => {
            const shuffled = [...daftarSiswa].sort(() => Math.random() - 0.5);
            const totalKelompok = Math.ceil(shuffled.length / ukuranKelompok);
            const hasil = [];
            for (let i = 0; i < totalKelompok; i++) {
                const anggota = shuffled
                    .slice(i * ukuranKelompok, (i + 1) * ukuranKelompok)
                    .map((s) => String(s.id_siswa));
                hasil.push({
                    nama_kelompok: `${namaTugasKelompok} - Kelompok ${i + 1}`,
                    anggota_ids: anggota,
                });
            }
            setKelompokDraft(hasil);
            setIsSpinning(false);
            playNotifBeep();
        }, 2800);
    }

    async function handleLockAndSaveKelompok() {
        if (kelompokDraft.length === 0) return;
        const tugasYangDisimpan = namaTugasKelompok;
        const confirm = await Swal.fire({
            title: "Kunci & Simpan Kelompok Baru?",
            text: `Kelompok untuk "${tugasYangDisimpan}" akan ditambahkan.`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Ya, Kunci & Simpan",
            confirmButtonColor: "#059669",
        });
        if (!confirm.isConfirmed) return;

        Swal.fire({
            title: "Menyimpan...",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
        });
        try {
            await saveKelompokBulk(selectedKelas, kelompokDraft);
            delete kelompokCacheRef.current[selectedKelas];
            setKelompokDraft([]);
            setUkuranKelompok(null);
            setNamaTugasKelompok("");
            setSelectedTugasMenu(tugasYangDisimpan);
            await loadKelompokDanNilai(selectedKelas, { force: true });
            Swal.fire({
                icon: "success",
                title: "Kelompok tersimpan!",
                timer: 1300,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal simpan kelompok",
                text: err.message,
            });
        }
    }

    async function handleDeleteTugasKelompok(namaTugas, e) {
        e.stopPropagation();
        const res = await Swal.fire({
            title: `Hapus "${namaTugas}"?`,
            text: "Semua kelompok & nilai kelompok di tugas ini akan dihapus.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e11d48",
            confirmButtonText: "Ya, Hapus",
        });
        if (!res.isConfirmed) return;
        try {
            await deleteTugasKelompok(selectedKelas, namaTugas);
            delete kelompokCacheRef.current[selectedKelas];
            if (selectedTugasMenu === namaTugas) setSelectedTugasMenu(null);
            await loadKelompokDanNilai(selectedKelas, { force: true });
            Swal.fire({
                icon: "success",
                title: "Tugas dihapus",
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal hapus tugas",
                text: err.message,
            });
        }
    }

    async function handleInputNilaiKelompok(k) {
        const { tugas, kelompok } = parseTugasAndKelompok(k.nama_kelompok);
        const { value: nilai } = await Swal.fire({
            title: `Nilai ${kelompok}`,
            text: `Tugas: ${tugas} (otomatis masuk ke nilai individu anggota)`,
            input: "number",
            inputPlaceholder: "0 - 100",
            showCancelButton: true,
            confirmButtonText: "Simpan",
            confirmButtonColor: "#92400e",
            inputValidator: (val) => {
                if (val === "" || val === null || isNaN(val) || Number(val) < 0)
                    return "Angka tidak valid!";
            },
        });
        if (nilai !== undefined) {
            try {
                await addNilaiKelompok({
                    tanggal: todayStr,
                    id_kelas: selectedKelas,
                    id_kelompok: k.id_kelompok,
                    nilai: Number(nilai),
                    keterangan: tugas,
                    anggota_ids: k.anggota_ids,
                    siswaById,
                });
                delete kelompokCacheRef.current[selectedKelas];
                await Promise.all([
                    loadKelompokDanNilai(selectedKelas, { force: true }),
                    loadNilai(),
                ]);
                Swal.fire({
                    icon: "success",
                    title: `${kelompok}: ${nilai}`,
                    text: "Nilai tersimpan & masuk ke nilai individu!",
                    timer: 1400,
                    showConfirmButton: false,
                });
            } catch (err) {
                Swal.fire({
                    icon: "error",
                    title: "Gagal simpan nilai kelompok",
                    text: err.message,
                });
            }
        }
    }

    async function handleResetAllData() {
        const { value: confirmText } = await Swal.fire({
            title: "Reset Semua Data Akun Ini?",
            html: `<div class="text-left text-sm text-slate-600 space-y-2"><p>Menghapus permanen khusus untuk akun kamu: Absensi, Nilai, Kelompok, Sesi QR.</p><p class="text-emerald-700 font-semibold">✅ Data Kelas, Siswa, dan akun guru lain tetap AMAN.</p><p>Ketik <strong>RESET</strong> untuk konfirmasi:</p></div>`,
            input: "text",
            inputPlaceholder: "Ketik RESET",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e11d48",
            confirmButtonText: "Ya, Reset Sekarang",
            inputValidator: (val) => {
                if (
                    String(val || "")
                        .trim()
                        .toUpperCase() !== "RESET"
                )
                    return "Ketik RESET dengan benar!";
            },
        });
        if (!confirmText) return;

        Swal.fire({
            title: "Mereset data...",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
        });
        try {
            await resetDataExceptSiswa();
            kelasCacheRef.current = {};
            kelompokCacheRef.current = {};
            setAbsenHariIni([]);
            setRekapData([]);
            setPendingStatusChanges({});
            setLockedAbsenKeys([]);
            localStorage.removeItem("guru_locked_absen");
            setNilaiList([]);
            setKelompokList([]);
            setKelompokDraft([]);
            setNilaiKelompokList([]);
            setUkuranKelompok(null);
            setNamaTugasKelompok("");
            setSelectedTugasMenu(null);
            prevCountRef.current = 0;
            Object.keys(localStorage)
                .filter((k) => k.startsWith("guru_sesi_"))
                .forEach((k) => localStorage.removeItem(k));
            setSesiAktif(false);
            setSesiEndedToday(false);
            setQrPayload("");
            setSessionId("");
            Swal.fire({
                icon: "success",
                title: "Data berhasil di-reset!",
                timer: 1600,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal reset data",
                text: err.message,
            });
        }
    }

    async function handleOpenEditNamaModal() {
        const currentName =
            currentUser?.user_metadata?.full_name ||
            currentUser?.email?.split("@")[0] ||
            "";

        const { value: namaBaru } = await Swal.fire({
            title: "Ubah Nama Guru",
            input: "text",
            inputLabel: `Akun: ${currentUser?.email || "-"}`,
            inputValue: currentName,
            inputPlaceholder: "Contoh: Ananda Indra Setiawan",
            showCancelButton: true,
            confirmButtonText: "Simpan Nama",
            cancelButtonText: "Batal",
            confirmButtonColor: "#21140d",
            inputValidator: (val) => {
                if (!String(val || "").trim())
                    return "Nama tidak boleh kosong!";
            },
        });

        if (!namaBaru) return;
        try {
            const updatedUser = await updateGuruProfile(namaBaru);
            setCurrentUser(updatedUser);
            Swal.fire({
                icon: "success",
                title: "Nama guru diperbarui!",
                timer: 1300,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal update nama",
                text: err?.message || "Coba lagi.",
            });
        }
    }

    async function handleOpenGantiPasswordModal() {
        const { value: formValues } = await Swal.fire({
            title: "Ganti Password",
            html: `
        <div class="text-left space-y-3 mt-2">
          <div>
            <label class="text-xs font-semibold text-slate-600">Password Baru</label>
            <input id="swal-new-pass" type="password" class="swal2-input !m-0 !mt-1 !w-full !text-sm" placeholder="Minimal 6 karakter" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-600">Konfirmasi Password Baru</label>
            <input id="swal-confirm-pass" type="password" class="swal2-input !m-0 !mt-1 !w-full !text-sm" placeholder="Ulangi password baru" />
          </div>
        </div>
      `,
            showCancelButton: true,
            confirmButtonText: "Update Password",
            cancelButtonText: "Batal",
            confirmButtonColor: "#059669",
            preConfirm: () => {
                const pass = document.getElementById("swal-new-pass").value;
                const confirm =
                    document.getElementById("swal-confirm-pass").value;
                if (pass.length < 6) {
                    return Swal.showValidationMessage(
                        "Password minimal 6 karakter!",
                    );
                }
                if (pass !== confirm) {
                    return Swal.showValidationMessage(
                        "Konfirmasi password tidak cocok!",
                    );
                }
                return { pass };
            },
        });

        if (!formValues) return;
        try {
            await updateGuruPassword(formValues.pass);
            Swal.fire({
                icon: "success",
                title: "Password berhasil diganti!",
                timer: 1400,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Gagal ganti password",
                text: err?.message || "Coba lagi.",
            });
        }
    }

    async function handleDownloadRekapNilai() {
        const listNilai = await getNilai(selectedKelas);
        const namaKelas = kelasAktifObj?.nama_kelas || selectedKelas;

        const mapBySiswa = {};
        listNilai.forEach((n) => {
            const id = String(n.id_siswa);
            if (!mapBySiswa[id]) mapBySiswa[id] = { total: 0, count: 0 };
            mapBySiswa[id].total += safeNum(n.nilai);
            mapBySiswa[id].count += 1;
        });

        const rows = daftarSiswa.map((s) => {
            const stat = mapBySiswa[String(s.id_siswa)] || {
                total: 0,
                count: 0,
            };
            return {
                NIS: s.nis || "-",
                "Nama Lengkap": s.nama_siswa || "-",
                Kelas: namaKelas,
                "Jumlah Penilaian": stat.count,
                "Total Nilai": stat.total,
                "Rata-rata":
                    stat.count > 0
                        ? Math.round((stat.total / stat.count) * 10) / 10
                        : 0,
            };
        });

        if (rows.length === 0) {
            Swal.fire({ icon: "info", title: "Data siswa kosong" });
            return;
        }
        exportNilaiToExcel(rows, `Rekap_Nilai_${namaKelas}.xlsx`);
    }

    async function handleDownloadBulan() {
        const rows = await getAbsensi({
            id_kelas: selectedKelas,
            bulan: rekapBulan,
        });
        const cleanRows = formatRekapForExcel(rows);
        if (cleanRows.length === 0)
            return Swal.fire({ icon: "info", title: "Data kosong" });
        exportToExcel(
            cleanRows,
            `Rekap_${kelasAktifObj?.nama_kelas || selectedKelas}_Bulan_${rekapBulan}.xlsx`,
        );
    }

    async function handleDownloadSemester() {
        const rows = await getAbsensi({
            id_kelas: selectedKelas,
            semester: rekapSemester,
            tahun: rekapTahun,
        });
        const cleanRows = formatRekapForExcel(rows);
        if (cleanRows.length === 0)
            return Swal.fire({ icon: "info", title: "Data kosong" });
        exportToExcel(
            cleanRows,
            `Rekap_${
                kelasAktifObj?.nama_kelas || selectedKelas
            }_Semester_${rekapSemester}_${rekapTahun}.xlsx`,
        );
    }

    const nilaiPerKelompokMap = nilaiKelompokList.reduce((acc, item) => {
        const key = String(item.id_kelompok || "unknown");
        if (!acc[key]) acc[key] = { total: 0, count: 0 };
        acc[key].total += safeNum(item.nilai);
        acc[key].count += 1;
        return acc;
    }, {});

    const daftarTugasMenu = Array.from(
        kelompokList
            .reduce((map, k) => {
                const info = parseTugasAndKelompok(k.nama_kelompok);
                if (!map.has(info.tugas))
                    map.set(info.tugas, {
                        nama_tugas: info.tugas,
                        jumlah_kelompok: 0,
                        sudah_dinilai: 0,
                    });
                const entry = map.get(info.tugas);
                entry.jumlah_kelompok += 1;
                if (
                    (nilaiPerKelompokMap[String(k.id_kelompok)]?.count || 0) > 0
                )
                    entry.sudah_dinilai += 1;
                return map;
            }, new Map())
            .values(),
    );

    const semuaKelompokDalamTugas = selectedTugasMenu
        ? kelompokList.filter(
              (k) =>
                  parseTugasAndKelompok(k.nama_kelompok).tugas ===
                  selectedTugasMenu,
          )
        : [];

    const kelompokBelumDinilai = semuaKelompokDalamTugas.filter(
        (k) => (nilaiPerKelompokMap[String(k.id_kelompok)]?.count || 0) === 0,
    );

    const leaderboardKelompok = semuaKelompokDalamTugas
        .map((k) => {
            const info = parseTugasAndKelompok(k.nama_kelompok);
            const stat = nilaiPerKelompokMap[String(k.id_kelompok)] || {
                total: 0,
                count: 0,
            };
            return {
                id_kelompok: k.id_kelompok,
                nama_kelompok: info.kelompok,
                total_nilai: stat.total,
                jumlah_penilaian: stat.count,
            };
        })
        .sort(
            (a, b) =>
                b.total_nilai - a.total_nilai ||
                a.nama_kelompok.localeCompare(b.nama_kelompok),
        );

    const leaderboard = Object.values(
        nilaiList.reduce((acc, item) => {
            const key = `${item.id_kelas}-${item.id_siswa}`;
            if (!acc[key])
                acc[key] = {
                    id_siswa: item.id_siswa,
                    nama_siswa: item.nama_siswa,
                    id_kelas: item.id_kelas,
                    total_nilai: 0,
                    jumlah_tugas: 0,
                };
            acc[key].total_nilai += safeNum(item.nilai);
            acc[key].jumlah_tugas += 1;
            return acc;
        }, {}),
    ).sort((a, b) => b.total_nilai - a.total_nilai);

    async function handleLogin(e) {
        e.preventDefault();
        setLoginError("");
        try {
            await loginGuru(email, password);
            if (rememberMe) {
                localStorage.setItem("guru_remember", "true");
                localStorage.setItem("guru_remember_email", email.trim());
            } else {
                localStorage.removeItem("guru_remember");
                localStorage.removeItem("guru_remember_email");
            }
            setIsAuth(true);
            setActiveTab("dashboard");
        } catch (err) {
            setLoginError(err?.message || "Email atau password salah.");
        }
    }

    async function handleLogout() {
        try {
            await logoutGuru();
        } catch {}
        localStorage.removeItem("guru_selected_kelas");
        localStorage.removeItem("guru_locked_absen");
        Object.keys(localStorage)
            .filter((k) => k.startsWith("guru_sesi_"))
            .forEach((k) => localStorage.removeItem(k));

        kelasCacheRef.current = {};
        kelompokCacheRef.current = {};
        hasLoadedResetOnceRef.current = false;
        prevPendingReqCountRef.current = 0;

        setCurrentUser(null);
        setPassword("");
        setShowPassword(false);
        setSelectedKelas("");
        setDaftarKelas([]);
        setDaftarSiswa([]);
        setAbsenHariIni([]);
        setRekapData([]);
        setPendingStatusChanges({});
        setNilaiList([]);
        setKelompokList([]);
        setKelompokDraft([]);
        setNilaiKelompokList([]);
        setResetRequests([]);
        setSelectedTugasMenu(null);
        setQrPayload("");
        setSessionId("");
        setSesiAktif(false);
        setSesiEndedToday(false);
        setMobileMenuOpen(false);
        setKelasPickerOpen(false);
        setActiveTab("dashboard");
        setIsAuth(false);
    }

    function selectTab(key) {
        setActiveTab(key);
        setMobileMenuOpen(false);
    }

    function openKelasPicker() {
        setKelasSearch("");
        setKelasPickerOpen(true);
    }

    function handlePickKelas(idKelas) {
        setSelectedKelas(String(idKelas));
        setKelasPickerOpen(false);
        setMobileMenuOpen(false);
    }

    if (!authReady) {
        return (
            <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center text-sm font-bold text-stone-500">
                Memuat Portal Guru...
            </div>
        );
    }

    if (!isAuth) {
        return (
            <LoginPage
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                rememberMe={rememberMe}
                setRememberMe={setRememberMe}
                loginError={loginError}
                onSubmit={handleLogin}
            />
        );
    }

    return (
        <div className="min-h-screen bg-[#f5f5f5] text-stone-900 flex">
            <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
                <Sidebar
                    isMobile={false}
                    activeTab={activeTab}
                    kelasAktifObj={kelasAktifObj}
                    daftarKelasLength={daftarKelas.length}
                    sesiAktif={sesiAktif}
                    pendingResetCount={pendingResetCount}
                    currentUser={currentUser}
                    onSelectTab={selectTab}
                    onOpenKelasPicker={openKelasPicker}
                    onCloseMobile={() => setMobileMenuOpen(false)}
                    onLogout={handleLogout}
                />
            </aside>

            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/50"
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <div className="relative w-64 max-w-[82vw] h-full z-10">
                        <Sidebar
                            isMobile={true}
                            activeTab={activeTab}
                            kelasAktifObj={kelasAktifObj}
                            daftarKelasLength={daftarKelas.length}
                            sesiAktif={sesiAktif}
                            pendingResetCount={pendingResetCount}
                            currentUser={currentUser}
                            onSelectTab={selectTab}
                            onOpenKelasPicker={openKelasPicker}
                            onCloseMobile={() => setMobileMenuOpen(false)}
                            onLogout={handleLogout}
                        />
                    </div>
                </div>
            )}

            <KelasPickerModal
                open={kelasPickerOpen}
                kelasSearch={kelasSearch}
                setKelasSearch={setKelasSearch}
                filteredKelas={filteredKelasPicker}
                selectedKelas={selectedKelas}
                onPickKelas={handlePickKelas}
                onClose={() => setKelasPickerOpen(false)}
            />

            <div className="flex-1 min-w-0 flex flex-col">
                <div className="h-1 w-full bg-gradient-to-r from-[#21140d] via-amber-600 to-amber-400" />

                <Header
                    kelasAktifObj={kelasAktifObj}
                    todayStr={todayStr}
                    sesiAktif={sesiAktif}
                    sesiEndedToday={sesiEndedToday}
                    onOpenMobileMenu={() => setMobileMenuOpen(true)}
                    onOpenKelasPicker={openKelasPicker}
                />

                {notifToast && (
                    <button
                        type="button"
                        onClick={() => {
                            setNotifToast(null);
                            selectTab("reset_requests");
                        }}
                        className="fixed bottom-5 right-5 z-50 bg-[#21140d] text-amber-50 border border-amber-400/40 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-sm font-semibold hover:bg-[#342117] transition"
                    >
                        <Bell size={17} className="text-amber-400 shrink-0" />
                        <span>{notifToast}</span>
                    </button>
                )}

                <main className="flex-1 px-5 lg:px-9 pb-10 max-w-[1280px] w-full">
                    {activeTab === "dashboard" && (
                        <Home
                            kelasAktifObj={kelasAktifObj}
                            selectedKelas={selectedKelas}
                            daftarSiswa={daftarSiswa}
                            absenHariIni={absenHariIni}
                            sesiAktif={sesiAktif}
                            sesiEndedToday={sesiEndedToday}
                            sesiSecondsLeft={sesiSecondsLeft}
                            qrSecondsLeft={qrSecondsLeft}
                            qrPayload={qrPayload}
                            sessionId={sessionId}
                            syncing={syncing}
                            pendingResetCount={pendingResetCount}
                            onSelectTab={selectTab}
                            onSyncSesiQR={syncSesiQR}
                            onBukaKunciPerangkat={handleBukaKunciPerangkat}
                            onAkhiriKelas={handleAkhiriKelas}
                        />
                    )}

                    {activeTab === "ulangan" && (
                        <UlanganTab
                            selectedKelas={selectedKelas}
                            kelasAktifObj={kelasAktifObj}
                            todayStr={todayStr}
                        />
                    )}

                    {activeTab === "reset_requests" && (
                        <RequestReset
                            resetRequests={resetRequests}
                            loadingResetReqs={loadingResetReqs}
                            resetFetchError={resetFetchError}
                            processingReqId={processingReqId}
                            browserNotifEnabled={browserNotifEnabled}
                            onRequestBrowserNotif={
                                requestBrowserNotifPermission
                            }
                            onReload={loadResetRequests}
                            onApprove={handleApproveReset}
                            onReject={handleRejectReset}
                        />
                    )}

                    {activeTab === "master" && (
                        <KelasSiswa
                            daftarKelas={daftarKelas}
                            selectedKelas={selectedKelas}
                            setSelectedKelas={setSelectedKelas}
                            kelasAktifObj={kelasAktifObj}
                            daftarSiswa={daftarSiswa}
                            newKelasNama={newKelasNama}
                            setNewKelasNama={setNewKelasNama}
                            newTahunAjaran={newTahunAjaran}
                            setNewTahunAjaran={setNewTahunAjaran}
                            newNis={newNis}
                            setNewNis={setNewNis}
                            newNamaSiswa={newNamaSiswa}
                            setNewNamaSiswa={setNewNamaSiswa}
                            onAddKelas={handleAddKelas}
                            onEditKelas={handleEditKelas}
                            onDeleteKelas={handleDeleteKelas}
                            onDownloadTemplate={handleDownloadTemplate}
                            onImportExcel={handleImportExcel}
                            onAddSiswa={handleAddSiswa}
                            onEditSiswa={handleEditSiswa}
                            onDeleteSiswa={handleDeleteSiswa}
                        />
                    )}

                    {activeTab === "kelompok" && (
                        <Kelompok
                            daftarSiswa={daftarSiswa}
                            siswaById={siswaById}
                            wheelAngle={wheelAngle}
                            isSpinning={isSpinning}
                            ukuranKelompok={ukuranKelompok}
                            namaTugasKelompok={namaTugasKelompok}
                            kelompokDraft={kelompokDraft}
                            setKelompokDraft={setKelompokDraft}
                            daftarTugasMenu={daftarTugasMenu}
                            selectedTugasMenu={selectedTugasMenu}
                            setSelectedTugasMenu={setSelectedTugasMenu}
                            kelompokBelumDinilai={kelompokBelumDinilai}
                            leaderboardKelompok={leaderboardKelompok}
                            onTanyaUkuranKelompok={handleTanyaUkuranKelompok}
                            onSpinAll={handleSpinAll}
                            onLockAndSaveKelompok={handleLockAndSaveKelompok}
                            onDeleteTugasKelompok={handleDeleteTugasKelompok}
                            onInputNilaiKelompok={handleInputNilaiKelompok}
                        />
                    )}

                    {activeTab === "rank" && (
                        <Leaderboard
                            daftarSiswa={daftarSiswa}
                            leaderboard={leaderboard}
                            searchSiswaNilai={searchSiswaNilai}
                            setSearchSiswaNilai={setSearchSiswaNilai}
                            rankScope={rankScope}
                            setRankScope={setRankScope}
                            onInputNilai={handleInputNilai}
                        />
                    )}

                    {activeTab === "rekap" && (
                        <Riwayat
                            selectedKelas={selectedKelas}
                            kelasAktifObj={kelasAktifObj}
                            rekapBulan={rekapBulan}
                            setRekapBulan={setRekapBulan}
                            rekapSemester={rekapSemester}
                            setRekapSemester={setRekapSemester}
                            rekapTahun={rekapTahun}
                            setRekapTahun={setRekapTahun}
                            filterTanggal={filterTanggal}
                            setFilterTanggal={setFilterTanggal}
                            rekapData={rekapData}
                            pendingStatusChanges={pendingStatusChanges}
                            setPendingStatusChanges={setPendingStatusChanges}
                            lockedAbsenKeys={lockedAbsenKeys}
                            savingStatus={savingStatus}
                            onDownloadRekapNilai={handleDownloadRekapNilai}
                            onDownloadBulan={handleDownloadBulan}
                            onDownloadSemester={handleDownloadSemester}
                            onDraftStatusChange={handleDraftStatusChange}
                            onSaveAllStatusChanges={handleSaveAllStatusChanges}
                        />
                    )}

                    {activeTab === "settings" && (
                        <div className="max-w-2xl space-y-5">
                            <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs">
                                <h3 className="text-base font-black text-stone-900 flex items-center gap-2 mb-1">
                                    <Settings
                                        size={19}
                                        className="text-[#92400e]"
                                    />{" "}
                                    Pengaturan Akun & Sistem
                                </h3>
                                <p className="text-xs text-stone-500">
                                    Kelola profil guru, password, cache timer
                                    lokal, dan reset data khusus untuk akun kamu
                                    sendiri.
                                </p>
                            </div>

                            <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h4 className="text-sm font-bold text-stone-900">
                                        Profil Akun Guru
                                    </h4>
                                    <p className="text-xs text-stone-600 mt-1 font-semibold">
                                        {currentUser?.user_metadata
                                            ?.full_name ||
                                            currentUser?.email?.split("@")[0] ||
                                            "Belum diatur"}
                                    </p>
                                    <p className="text-[11px] text-stone-500 mt-0.5">
                                        {currentUser?.email || "-"}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleOpenEditNamaModal}
                                    className="px-4 py-2.5 rounded-2xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-xs font-bold shrink-0"
                                >
                                    Ubah Nama
                                </button>
                            </div>

                            <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h4 className="text-sm font-bold text-stone-900">
                                        Keamanan Password
                                    </h4>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Ganti password login akun guru ini
                                        (minimal 6 karakter).
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleOpenGantiPasswordModal}
                                    className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
                                >
                                    Ganti Password
                                </button>
                            </div>

                            <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h4 className="text-sm font-bold text-stone-900">
                                        Bersihkan Cache Timer Lokal
                                    </h4>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        Hanya membersihkan timer lokal di
                                        browser ini. Tidak mengubah database
                                        sama sekali.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        Object.keys(localStorage)
                                            .filter((k) =>
                                                k.startsWith("guru_sesi_"),
                                            )
                                            .forEach((k) =>
                                                localStorage.removeItem(k),
                                            );
                                        kelasCacheRef.current = {};
                                        kelompokCacheRef.current = {};
                                        setSesiAktif(false);
                                        setSesiEndedToday(false);
                                        setQrPayload("");
                                        setSessionId("");
                                        Swal.fire({
                                            icon: "success",
                                            title: "Cache sesi dibersihkan",
                                            timer: 1300,
                                            showConfirmButton: false,
                                        });
                                    }}
                                    className="px-4 py-2.5 rounded-2xl bg-[#21140d] hover:bg-[#342117] text-amber-200 text-xs font-bold shrink-0"
                                >
                                    Bersihkan Cache
                                </button>
                            </div>

                            <div className="bg-rose-50 p-6 rounded-3xl border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h4 className="text-sm font-black text-rose-950 flex items-center gap-1.5">
                                        <ShieldAlert size={16} /> Reset Data
                                        Semester (Akun Ini)
                                    </h4>
                                    <p className="text-xs text-rose-700 mt-0.5">
                                        Menghapus Absensi, Nilai, Kelompok, dan
                                        Sesi Aktif{" "}
                                        <strong>khusus milik akun kamu</strong>.
                                        Data guru lain dan data{" "}
                                        <strong>Kelas & Siswa</strong> tetap
                                        aman.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleResetAllData}
                                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0"
                                >
                                    <Trash2 size={15} /> Reset Data
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
