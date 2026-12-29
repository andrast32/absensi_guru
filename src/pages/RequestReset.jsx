import { Smartphone, BellRing, RefreshCw, Check, Ban, Clock } from "lucide-react";
import { formatDateTimeShort } from "../utils/formatters";

export default function RequestReset({
  resetRequests,
  loadingResetReqs,
  resetFetchError,
  processingReqId,
  browserNotifEnabled,
  onRequestBrowserNotif,
  onReload,
  onApprove,
  onReject,
}) {
  return (
    <div className="space-y-5">
      <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-black text-stone-900 flex items-center gap-2">
            <Smartphone size={19} className="text-[#92400e]" /> Request Reset
            Perangkat Siswa
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Setujui atau tolak permintaan siswa untuk membuka kunci perangkat /
            pindah kelas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!browserNotifEnabled && (
            <button
              type="button"
              onClick={onRequestBrowserNotif}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold"
            >
              <BellRing size={14} /> Aktifkan Notif Browser
            </button>
          )}
          <button
            type="button"
            onClick={() => onReload(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold"
          >
            <RefreshCw
              size={14}
              className={loadingResetReqs ? "animate-spin" : ""}
            />{" "}
            Muat Ulang
          </button>
        </div>
      </div>

      {resetFetchError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {resetFetchError}
        </div>
      )}

      {loadingResetReqs && resetRequests.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-stone-200 text-center text-xs text-stone-400">
          Memuat daftar request reset...
        </div>
      ) : resetRequests.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-dashed border-stone-300 text-center text-sm text-stone-400">
          Belum ada permintaan reset perangkat dari siswa.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resetRequests.map((req) => {
            const status = String(req.status || "PENDING").toUpperCase();
            const isPending = status === "PENDING";
            const isBusy = processingReqId === String(req.request_id);
            return (
              <div
                key={req.request_id}
                className={`bg-white p-5 rounded-3xl border shadow-xs space-y-3 ${
                  isPending
                    ? "border-amber-300 ring-1 ring-amber-200/70"
                    : "border-stone-200/90"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-black text-sm text-stone-900 truncate">
                      {req.nama_siswa || "Siswa"}
                    </h3>
                    <p className="text-[11px] text-stone-500 font-mono">
                      NIS: {req.nis || "-"} · Kelas: {req.id_kelas || "-"}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                      status === "APPROVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : status === "REJECTED"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {status === "APPROVED" ? (
                      <Check size={11} />
                    ) : status === "REJECTED" ? (
                      <Ban size={11} />
                    ) : (
                      <Clock size={11} />
                    )}
                    {status}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/70 text-[11px] text-stone-600 space-y-1">
                  <p>
                    <span className="font-bold text-stone-800">Perangkat:</span>{" "}
                    {req.device_label || "-"}
                  </p>
                  <p className="font-mono text-[10px] text-stone-400 truncate">
                    ID: {req.device_id || "-"}
                  </p>
                  <p>
                    <span className="font-bold text-stone-800">Waktu:</span>{" "}
                    {formatDateTimeShort(req.requested_at)}
                  </p>
                  {req.note && (
                    <p className="text-rose-700">
                      <span className="font-bold">Catatan:</span> {req.note}
                    </p>
                  )}
                </div>

                {isPending && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onApprove(req)}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Check size={14} /> Setujui
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onReject(req)}
                      className="flex-1 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Ban size={14} /> Tolak
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}