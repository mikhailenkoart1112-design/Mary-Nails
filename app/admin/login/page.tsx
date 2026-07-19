"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

const ADMIN_PASSWORD = "manikurchik";
const AUTH_KEY = "mary-nails-admin-auth";

export default function AdminLoginPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.trim() === ADMIN_PASSWORD) {
      localStorage.setItem(AUTH_KEY, "true");
      router.replace("/admin");
      return;
    }

    setError(true);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fcf8f5] px-4 py-10">
      <div className="pointer-events-none absolute -left-40 -top-24 h-[460px] w-[460px] rounded-full bg-[#efd9cf]/80 blur-[120px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-40 h-[500px] w-[500px] rounded-full bg-[#e3bda9]/45 blur-[140px]" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-[460px] overflow-hidden rounded-[38px] border border-white/90 bg-white/90 p-3 shadow-[0_35px_100px_rgba(94,60,44,0.16)] backdrop-blur-2xl"
      >
        <div className="rounded-[31px] border border-[#c89477]/10 bg-white px-6 py-8 sm:px-8 sm:py-9">
          <div className="flex items-center justify-between gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f8eee9] text-[#b97958] shadow-[inset_0_0_0_1px_rgba(185,121,88,0.08)]">
              <LockKeyhole size={25} strokeWidth={1.9} />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-[#fff7f3] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#b97958]">
              <Sparkles size={13} />
              Admin
            </div>
          </div>

          <div className="mt-8">
            <p className="m-0 text-[11px] font-black uppercase tracking-[0.3em] text-[#b97958]">
              Mary Nails
            </p>

            <h1 className="mb-0 mt-3 text-[43px] font-extrabold leading-[0.95] tracking-[-0.065em] text-[#352b27] sm:text-[50px]">
              Вхід в адмінку
            </h1>

            <p className="mb-0 mt-5 text-[15px] font-medium leading-7 text-[#88766d]">
              Введіть пароль, щоб перейти до керування записами,
              послугами та сайтом.
            </p>
          </div>

          <label className="mt-8 block">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#b97958]">
              Пароль
            </span>

            <div className="relative mt-3">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                autoComplete="current-password"
                autoFocus
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(false);
                }}
                placeholder="Введіть пароль"
                className={`h-[58px] w-full rounded-[20px] border bg-[#fcf8f5] px-5 pr-14 text-[16px] font-semibold text-[#352b27] outline-none transition placeholder:font-medium placeholder:text-[#b4a39a] ${
                  error
                    ? "border-red-300 ring-4 ring-red-100"
                    : "border-[#c89477]/20 focus:border-[#b97958]/55 focus:ring-4 focus:ring-[#b97958]/10"
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={
                  showPassword ? "Сховати пароль" : "Показати пароль"
                }
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border-none bg-white text-[#8d776c] shadow-[0_8px_20px_rgba(0,0,0,0.06)] transition hover:text-[#b97958]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="mt-4 rounded-[18px] bg-red-50 px-4 py-3">
              <p className="m-0 text-sm font-bold text-red-500">
                Неправильний пароль
              </p>
            </div>
          )}

          <button
            type="submit"
            className="mt-6 flex min-h-[58px] w-full items-center justify-between rounded-full border-none bg-[#bd8060] px-6 text-[15px] font-extrabold text-white shadow-[0_20px_45px_rgba(174,115,84,0.32)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#ad7356]"
          >
            <span className="flex-1 text-center">Увійти</span>

            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/16">
              <ArrowRight size={19} />
            </span>
          </button>

          <div className="mt-7 flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#b8a59b]">
            <span className="h-px w-8 bg-[#eadbd3]" />
            Захищена панель
            <span className="h-px w-8 bg-[#eadbd3]" />
          </div>
        </div>
      </form>
    </main>
  );
}