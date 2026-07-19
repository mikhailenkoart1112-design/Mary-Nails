import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import Container from "@/components/ui/Container";

export default function Footer() {
  return (
    <footer className="border-t border-[#c99b7a]/15 bg-[#fcf8f5] py-10">
      <Container className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-center sm:text-left">
          <div className="flex items-center justify-center gap-3 sm:justify-start">
            <span className="font-serif text-[28px] leading-none text-[#b47e5d]">
              MN
            </span>

            <div>
              <p className="text-sm font-black uppercase tracking-[0.24em] text-[#352b27]">
                Mary Nails
              </p>

              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.24em] text-[#a68c80]">
                Студія манікюру
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#807169]">
            Манікюр • Покриття • Дизайн • Догляд
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 text-sm sm:items-end">
          <Link
            href="https://www.instagram.com/mary_.nails_studio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[16px] border border-[#c99b7a]/20 bg-white/80 px-4 py-3 font-bold text-[#b47e5d] transition hover:-translate-y-0.5 hover:bg-white"
          >
            Instagram
            <ArrowUpRight size={17} />
          </Link>

          <p className="text-[#9a8b83]">© 2026 MARY NAILS</p>
        </div>
      </Container>
    </footer>
  );
}