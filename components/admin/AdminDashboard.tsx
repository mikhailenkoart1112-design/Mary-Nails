"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const AUTH_KEY = "mary-nails-admin-auth";

const cards = [
  {
    title: "Заявки",
    text: "Нові записи клієнтів та інформація про процедури.",
    href: "/admin/requests",
  },
  {
    title: "Зайняті дати",
    text: "Блокування окремого часу або цілого робочого дня.",
    href: "/admin/busy",
  },
  {
    title: "Прайс",
    text: "Редагування цін, категорій та порядку відображення.",
    href: "/admin/prices",
  },
  {
    title: "Послуги",
    text: "Манікюр, педикюр, укріплення та дизайн нігтів.",
    href: "/admin/services",
  },
  {
    title: "Галерея",
    text: "Додавання, редагування та приховування фотографій робіт.",
    href: "/admin/gallery",
  },
  {
    title: "Про мене",
    text: "Фото, опис та інформація про майстриню.",
    href: "/admin/about",
  },
  {
    title: "Блог",
    text: "Створення, редагування та приховування статей.",
    href: "/admin/blog",
  },
  {
    title: "Контакти",
    text: "Телефон, Instagram, адреса, графік і видимість полів.",
    href: "/admin/contacts",
  },
];

const cardStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  borderRadius: "34px",
  background: "#ffffff",
  padding: "26px 30px 30px",
  color: "inherit",
  textDecoration: "none",
  boxShadow: "0 22px 60px rgba(0,0,0,0.07)",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const auth = localStorage.getItem(AUTH_KEY);

    if (auth !== "true") {
      router.replace("/admin/login");
      return;
    }

    const timer = window.setTimeout(() => {
      setAllowed(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  function logout() {
    localStorage.removeItem(AUTH_KEY);
    router.replace("/admin/login");
  }

  if (!allowed) {
    return null;
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        background: "#fcf8f5",
        padding: "24px 10px 80px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "980px",
          margin: "0 auto",
        }}
      >
        <section style={cardStyle}>
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              lineHeight: "20px",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "#b47e5d",
            }}
          >
            MARY NAILS ADMIN
          </p>

          <h1
            style={{
              marginTop: "16px",
              marginBottom: 0,
              fontSize: "clamp(46px, 10vw, 72px)",
              lineHeight: "0.96",
              fontWeight: 800,
              letterSpacing: "-0.065em",
              color: "#352b27",
            }}
          >
            Адмінка
          </h1>

          <p
            style={{
              marginTop: "18px",
              marginBottom: 0,
              maxWidth: "700px",
              fontSize: "16px",
              lineHeight: "1.75",
              color: "#77716b",
            }}
          >
            Керування заявками, зайнятими датами, послугами, цінами,
            галереєю, блогом, контактами та інформацією про майстриню.
          </p>

          <button
            type="button"
            onClick={logout}
            style={{
              width: "100%",
              minHeight: "52px",
              marginTop: "24px",
              border: "none",
              borderRadius: "999px",
              background: "#f8eee9",
              padding: "14px 22px",
              fontSize: "15px",
              fontWeight: 800,
              color: "#352b27",
              cursor: "pointer",
            }}
          >
            Вийти
          </button>
        </section>

        <section
          style={{
            display: "grid",
            width: "100%",
            gap: "24px",
            marginTop: "24px",
          }}
        >
          {cards.map((card) => (
            <Link key={card.title} href={card.href} style={cardStyle}>
              <p
                style={{
                  margin: 0,
                  fontSize: "12px",
                  lineHeight: "20px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.18em",
                  color: "#b47e5d",
                }}
              >
                Розділ адмінки
              </p>

              <h2
                style={{
                  marginTop: "16px",
                  marginBottom: 0,
                  fontSize: "27px",
                  lineHeight: "1.22",
                  fontWeight: 700,
                  letterSpacing: "-0.055em",
                  color: "#2b2826",
                  overflowWrap: "break-word",
                }}
              >
                {card.title}
              </h2>

              <p
                style={{
                  marginTop: "16px",
                  marginBottom: 0,
                  fontSize: "16px",
                  lineHeight: "1.75",
                  color: "#77716b",
                  overflowWrap: "break-word",
                }}
              >
                {card.text}
              </p>
            </Link>
          ))}
        </section>

        <Link
          href="/"
          style={{
            display: "flex",
            width: "100%",
            minHeight: "54px",
            boxSizing: "border-box",
            alignItems: "center",
            justifyContent: "center",
            marginTop: "24px",
            borderRadius: "999px",
            background: "#bd8060",
            padding: "14px 24px",
            fontSize: "15px",
            fontWeight: 800,
            color: "#ffffff",
            textDecoration: "none",
            boxShadow: "0 18px 40px rgba(174,115,84,0.28)",
          }}
        >
          Відкрити сайт
        </Link>
      </div>
    </main>
  );
}