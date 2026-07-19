"use client";

import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import MobileMenu from "./MobileMenu";
import BookingModal from "@/components/common/BookingModal";

const nav = [
  { label: "Головна", href: "/" },
  { label: "Послуги", href: "/services" },
  { label: "Галерея", href: "/gallery" },
  { label: "Блог", href: "/blog" },
  { label: "Прайс", href: "/prices" },
  { label: "Про мене", href: "/about" },
  { label: "Контакти", href: "/contacts" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    const openBooking = () => setBookingOpen(true);

    window.addEventListener("open-booking", openBooking);

    return () => {
      window.removeEventListener("open-booking", openBooking);
    };
  }, []);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="fixed left-0 top-0 z-40 w-full px-2.5 py-2.5 sm:px-5"
      >
<div className="mx-auto flex w-full max-w-[1240px] items-center justify-between rounded-[24px] border border-[#c99b7a]/20 bg-[#fffdfb]/92 py-2 pl-6 pr-2 shadow-[0_18px_50px_rgba(83,55,42,0.1)] backdrop-blur-2xl">          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="min-w-0"
          >
            <Link href="/" className="flex min-w-0 items-center">
  <span className="flex w-[68px] shrink-0 items-center justify-center pl-4 font-serif text-[27px] leading-none text-[#b47e5d]">
    MN
  </span>


<span className="ml-3 flex min-w-0 flex-col">
      <strong className="truncate text-[13px] font-black uppercase tracking-[0.22em] text-[#352b27] sm:text-sm">
      Mary Nails
    </strong>

    <small className="mt-1 truncate text-[8px] font-bold uppercase tracking-[0.24em] text-[#a68c80] sm:text-[9px]">
      Студія манікюру
    </small>
  </span>
</Link>
          </motion.div>

          <div className="flex shrink-0 items-center gap-2">
            <motion.button
              type="button"
              onClick={() => setBookingOpen(true)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="hidden h-12 items-center justify-center rounded-[16px] bg-gradient-to-r from-[#c89170] to-[#ae7354] px-5 text-sm font-black text-white shadow-[0_14px_35px_rgba(174,115,84,0.28)] md:inline-flex"
            >
              Записатися

              <span className="ml-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
                <ArrowUpRight size={16} />
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => setMenuOpen(true)}
              whileHover={{
                scale: 1.04,
                backgroundColor: "#f3e5de",
              }}
              whileTap={{ scale: 0.93 }}
              aria-label="Відкрити меню"
              className="flex h-12 w-12 items-center justify-center rounded-[16px] border border-[#c99b7a]/18 bg-[#f8eee9] text-[#352b27] shadow-[0_8px_24px_rgba(83,55,42,0.08)]"
            >
              <Menu size={24} />
            </motion.button>
          </div>
        </div>
      </motion.header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        nav={nav}
        onBooking={() => {
          setMenuOpen(false);
          setBookingOpen(true);
        }}
      />

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
      />
    </>
  );
}