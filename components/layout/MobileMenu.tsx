"use client";

import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";

type NavItem = {
  label: string;
  href: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  nav: NavItem[];
  onBooking: () => void;
};

export default function MobileMenu({
  open,
  onClose,
  nav,
  onBooking,
}: Props) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  function handleBooking() {
    onBooking();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-hidden bg-[#fcf8f5]/96 backdrop-blur-2xl"
        >
          <div className="pointer-events-none absolute -left-36 top-20 h-[360px] w-[360px] rounded-full bg-[#e7c7b7]/35 blur-[100px]" />
          <div className="pointer-events-none absolute -right-40 bottom-20 h-[400px] w-[400px] rounded-full bg-[#d9b18f]/20 blur-[110px]" />

          <div className="relative z-10 flex h-full flex-col px-4 pb-5 pt-4 sm:px-6">
            <div className="flex items-center justify-between rounded-[24px] border border-[#c99b7a]/20 bg-white/75 px-4 py-3 shadow-[0_16px_45px_rgba(83,55,42,0.08)] backdrop-blur-xl">
              <Link
                href="/"
                onClick={onClose}
                className="flex min-w-0 items-center"
              >
                <span className="flex w-[60px] shrink-0 items-center justify-center font-serif text-[27px] leading-none text-[#b47e5d]">
                  MN
                </span>

                <span className="ml-2 flex min-w-0 flex-col">
                  <strong className="truncate text-[13px] font-black uppercase tracking-[0.22em] text-[#352b27]">
                    Mary Nails
                  </strong>

                  <small className="mt-1 truncate text-[8px] font-bold uppercase tracking-[0.24em] text-[#a68c80]">
                    Студія манікюру
                  </small>
                </span>
              </Link>

              <motion.button
                type="button"
                onClick={onClose}
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.05 }}
                aria-label="Закрити меню"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-[#c99b7a]/18 bg-[#f8eee9] text-[#352b27]"
              >
                <X size={23} />
              </motion.button>
            </div>

            <div className="mt-8 flex-1 overflow-y-auto pb-28">
              <div className="flex flex-col gap-2.5">
                {nav.map((item, index) => {
                  const active = isActive(item.href);

                  return (
                    <motion.div
                      key={item.href}
                      initial={{
                        opacity: 0,
                        x: -20,
                        filter: "blur(7px)",
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        filter: "blur(0px)",
                      }}
                      transition={{
                        delay: index * 0.055,
                        duration: 0.35,
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={`group flex min-h-[62px] items-center justify-between rounded-[21px] border px-5 py-3 transition duration-300 ${
                          active
                            ? "border-[#c38a6b]/25 bg-white text-[#352b27] shadow-[0_18px_45px_rgba(83,55,42,0.09)]"
                            : "border-transparent text-[#352b27]/75 hover:border-[#c38a6b]/18 hover:bg-white/75 hover:text-[#352b27]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center">
  <span className="truncate text-[28px] font-semibold leading-none tracking-[-0.045em] sm:text-[34px]">
    {item.label}
  </span>
</div>

                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full transition ${
                            active
                              ? "bg-[#b47e5d]"
                              : "bg-[#b47e5d]/0 group-hover:bg-[#b47e5d]/55"
                          }`}
                        />
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handleBooking}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              whileTap={{ scale: 0.97 }}
              className="absolute bottom-5 left-4 right-4 flex h-16 items-center justify-center rounded-[21px] bg-gradient-to-r from-[#c89170] to-[#ae7354] px-6 text-lg font-black text-white shadow-[0_18px_45px_rgba(174,115,84,0.3)] sm:left-6 sm:right-6"
            >
              Записатися
              <ArrowUpRight className="ml-2" size={21} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}