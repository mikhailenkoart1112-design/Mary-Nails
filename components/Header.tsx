"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const links = [
  { name: "Головна", href: "/" },
  { name: "Послуги", href: "/services" },
  { name: "Ціни", href: "/prices" },
  { name: "Галерея", href: "/gallery" },
  { name: "Про майстриню", href: "/about" },
  { name: "Контакти", href: "/contacts" },
  { name: "Блог", href: "/blog" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <Link href="/" className="brand">
          <span className="brand-monogram">MN</span>

          <span className="brand-text">
            <strong>MARY NAILS</strong>
            <small>студія манікюру</small>
          </span>
        </Link>

        <button
          type="button"
          className="menu-button"
          onClick={() => setOpen(true)}
          aria-label="Відкрити меню"
        >
          <Menu size={22} />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="menu-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                className="menu-close"
                onClick={() => setOpen(false)}
                aria-label="Закрити меню"
              >
                <X size={22} />
              </button>

              <div className="menu-brand">
                <span>MN</span>
                <p>MARY NAILS</p>
              </div>

              <nav className="menu-links">
                {links.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + index * 0.05 }}
                  >
                    <Link href={link.href} onClick={() => setOpen(false)}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      {link.name}
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}