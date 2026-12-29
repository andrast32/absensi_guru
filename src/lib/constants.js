import {
    Home,
    Users,
    Shuffle,
    ClipboardCheck,
    Trophy,
    History,
    Smartphone,
    Settings,
} from "lucide-react";

export const WHEEL_COLORS = [
    "#b45309",
    "#0f766e",
    "#4338ca",
    "#be123c",
    "#6d28d9",
    "#0369a1",
    "#92400e",
    "#047857",
    "#5b21b6",
    "#c2410c",
    "#1d4ed8",
    "#0e7490",
];

export const NAV_ITEMS = [
    { key: "dashboard", label: "Home", sub: "Sesi QR & ringkasan", icon: Home },
    {
        key: "master",
        label: "Kelas & Siswa",
        sub: "Roster & Excel",
        icon: Users,
    },
    {
        key: "kelompok",
        label: "Kelompok & Tim",
        sub: "Spinner & nilai tim",
        icon: Shuffle,
    },
    {
        key: "ulangan",
        label: "Ulangan Harian",
        sub: "Soal, QR & koreksi",
        icon: ClipboardCheck,
    },
    {
        key: "rank",
        label: "Leaderboard",
        sub: "Rank & input nilai",
        icon: Trophy,
    },
    {
        key: "rekap",
        label: "Riwayat & Excel",
        sub: "Log & export",
        icon: History,
    },
    {
        key: "reset_requests",
        label: "Request Reset",
        sub: "Persetujuan ganti HP/kelas",
        icon: Smartphone,
    },
    {
        key: "settings",
        label: "Pengaturan",
        sub: "Cache & reset data",
        icon: Settings,
    },
];

export const KELAS_CACHE_TTL_MS = 45000;
