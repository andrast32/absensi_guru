export default function Footer() {
  return (
    <footer className="px-5 lg:px-9 py-4 border-t border-stone-200/80 text-[11px] text-stone-400 flex flex-wrap items-center justify-between gap-2">
      <span>Portal Guru · Absensi & Akademik</span>
      <span>© {new Date().getFullYear()} · Powered by Supabase</span>
    </footer>
  );
}