import * as XLSX from "xlsx";

export function getLocalDateStr(date = new Date()) {
    const offsetMs = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function normalizeDateKey(val, fallback = "") {
    const raw = String(val || fallback).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
        const d = new Date(raw);
        if (!Number.isNaN(d.getTime())) {
            return d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
        }
        return raw.slice(0, 10);
    }
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return fallback;
    return d.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

export function formatTanggalDisplay(val, fallback = "") {
    const key = normalizeDateKey(val, fallback);
    if (!key) return "-";
    const [y, m, d] = key.split("-");
    return `${d}/${m}/${y}`;
}

export function formatJamDisplay(val) {
    const raw = String(val || "").trim();
    if (!raw || raw === "-") return "-";
    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(raw)) return raw.slice(0, 5);
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw;
    return d.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
    });
}

export function formatDateTimeShort(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
    });
}

export function escapeHtml(value = "") {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export function parseTugasAndKelompok(namaKelompok = "") {
    const str = String(namaKelompok);
    const sep = " - ";
    const idx = str.lastIndexOf(sep);
    if (idx !== -1) {
        return {
            tugas: str.slice(0, idx).trim(),
            kelompok: str.slice(idx + sep.length).trim(),
        };
    }
    return { tugas: "Umum", kelompok: str.trim() };
}

export function safeNum(val) {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
}

export function formatTime(sec) {
    const safeSec = Math.max(0, sec);
    return `${String(Math.floor(safeSec / 60)).padStart(2, "0")}:${String(
        safeSec % 60,
    ).padStart(2, "0")}`;
}

export function describeSlice(cx, cy, r, startDeg, endDeg) {
    const rad = (d) => ((d - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad(startDeg));
    const y1 = cy + r * Math.sin(rad(startDeg));
    const x2 = cx + r * Math.cos(rad(endDeg));
    const y2 = cy + r * Math.sin(rad(endDeg));
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${
        endDeg - startDeg > 180 ? 1 : 0
    } 1 ${x2} ${y2} Z`;
}

export function exportToExcel(rows, filename = "Rekap_Absensi.xlsx") {
    const numbered = rows.map((r, i) => ({ No: i + 1, ...r }));
    const ws = XLSX.utils.json_to_sheet(numbered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Rekap");
    XLSX.writeFile(wb, filename);
}

export function exportNilaiToExcel(rows, filename = "Rekap_Nilai.xlsx") {
    const numbered = rows.map((r, i) => ({ No: i + 1, ...r }));
    const ws = XLSX.utils.json_to_sheet(numbered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Nilai");
    XLSX.writeFile(wb, filename);
}

export function playNotifBeep() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
    } catch {}
}
