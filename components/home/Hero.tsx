"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function Hero() {
  function openBooking() {
    window.dispatchEvent(new Event("open-booking"));
  }

  return (
    <section className="relative isolate min-h-screen overflow-hidden bg-[#fbf8f4] px-4 pb-16 pt-32">
      {/* Фонове фото */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-[position:70%_center] bg-no-repeat md:bg-center"
        style={{
          backgroundImage: "url('/images/home-bg.jpg')",
        }}
      />

      {/* Світлий шар для мобільних */}
      <div className="absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(252,248,245,0.68)_0%,rgba(252,248,245,0.48)_48%,rgba(252,248,245,0.88)_100%)] md:hidden" />

      {/* Градієнт для комп’ютера */}
      <div className="absolute inset-0 z-10 hidden bg-[linear-gradient(90deg,rgba(252,248,245,0.98)_0%,rgba(252,248,245,0.92)_35%,rgba(252,248,245,0.58)_58%,rgba(252,248,245,0.12)_100%)] md:block" />

      <div className="absolute inset-0 z-10 hidden bg-[linear-gradient(180deg,rgba(252,248,245,0.25)_0%,transparent_50%,rgba(252,248,245,0.62)_100%)] md:block" />

      {/* Декоративні відблиски */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#ead8c4]/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-white/45 blur-3xl" />
      </div>

      {/* Контент */}
      <div className="relative z-20 mx-auto flex min-h-[75vh] w-full max-w-6xl items-center">
        <div className="flex w-full max-w-2xl flex-col items-center text-center md:items-start md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#c7a16b]/25 bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-[#a77d45] shadow-[0_18px_45px_rgba(91,66,35,0.08)] backdrop-blur-xl"
          >
            <Sparkles size={16} />
            Mary Nails
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="mt-6 max-w-4xl text-[clamp(58px,13vw,120px)] font-semibold uppercase leading-[0.84] tracking-[-0.075em] text-[#302923] md:text-[clamp(72px,9vw,120px)]"
          >
            Mary
            <br />

            <span className="font-serif font-normal italic text-[#b88a4d]">
              Nails
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-7 max-w-xl text-[18px] font-semibold leading-[1.55] tracking-[-0.025em] text-[#756a61] sm:text-2xl"
          >
            Акуратний манікюр, стильний дизайн та професійний догляд за
            твоїми нігтями.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-9 grid w-full max-w-2xl gap-4 sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={openBooking}
              className="flex h-16 items-center justify-center rounded-full bg-[#b8894d] px-7 text-lg font-bold text-white shadow-[0_22px_55px_rgba(184,137,77,0.35)] transition hover:-translate-y-1 active:scale-[0.98]"
            >
              Записатися
              <ArrowRight className="ml-2" size={22} />
            </button>

            <Link
              href="/gallery"
              className="flex h-16 items-center justify-center rounded-full border border-[#b8894d]/20 bg-white/85 px-7 text-lg font-black text-[#302923] shadow-[0_22px_55px_rgba(80,57,32,0.08)] backdrop-blur-xl transition hover:-translate-y-1 active:scale-[0.98]"
            >
              Мої роботи
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.34 }}
            className="mt-7 flex flex-wrap justify-center gap-2 md:justify-start"
          >
            {["Манікюр", "Покриття", "Дизайн", "Догляд"].map((item) => (
              <span
                key={item}
                className="rounded-full border border-[#b8894d]/15 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#817368] backdrop-blur-md"
              >
                {item}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}