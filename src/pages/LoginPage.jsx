import { GraduationCap, Eye, EyeOff } from "lucide-react";

export default function LoginPage({
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  rememberMe,
  setRememberMe,
  loginError,
  onSubmit,
}) {
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-stone-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#f3e4d7] border border-[#e2c6ae] text-[#3a2214] flex items-center justify-center">
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-stone-900">Portal Guru</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                MODE GURU
              </span>
            </div>
            <p className="text-xs text-stone-500">Absensi QR & Akademik</p>
          </div>
        </div>

        {loginError && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-50 text-rose-700 text-xs border border-rose-200 font-medium">
            {loginError}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-stone-600">
              Email Guru
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full mt-1.5 px-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-600">Password</label>
            <div className="relative mt-1.5">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 pr-11 rounded-2xl border border-stone-200 bg-stone-50 text-sm outline-none focus:bg-white focus:border-[#4b2d1c]"
              />
              <button
                type="button"
                aria-label="Tampilkan atau sembunyikan password"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-stone-300"
            />
            <span>Ingat sesi di perangkat ini</span>
          </label>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#2c1910] to-[#5c361f] hover:opacity-95 text-white font-bold text-sm transition"
          >
            Masuk Dashboard Guru
          </button>
        </form>
      </div>
    </div>
  );
}