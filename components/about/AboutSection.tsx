"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Loader2 } from "lucide-react";

type AboutData = {
  name?: string;
  title?: string;
  description?: string;
  experience?: string;
  specialization?: string;
  quote?: string;
};

type AboutCard = {
  id: string;
  label: string;
  title: string;
  description: string;
};

const defaultAbout: AboutData = {
  name: "Марія",
  title: "Майстриня манікюру",
  description:
    "Створюю акуратний манікюр із любовʼю до деталей, комфорту та краси.",
  experience: "",
  specialization: "",
  quote: "",
};

export default function AboutSection() {
  const [about, setAbout] =
    useState<AboutData>(defaultAbout);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAbout() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/about", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Не вдалося завантажити інформацію."
          );
        }

        if (!cancelled) {
          setAbout({
            ...defaultAbout,
            ...(result.about || {}),
          });
        }
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Помилка завантаження інформації.";

          setError(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadAbout();

    return () => {
      cancelled = true;
    };
  }, []);

  const cards = useMemo<AboutCard[]>(() => {
    const preparedCards: AboutCard[] = [];

    if (about.description || about.title) {
      preparedCards.push({
        id: "about",
        label: "MARY NAILS",
        title: "Про мене",
        description: [
          about.title,
          about.description,
        ]
          .filter(Boolean)
          .join("\n\n"),
      });
    }

    if (about.name || about.title) {
      preparedCards.push({
        id: "master",
        label: "МАЙСТРИНЯ",
        title: about.name || "Mary Nails",
        description:
          about.title ||
          "Майстриня манікюру з любовʼю до деталей.",
      });
    }

    if (about.experience) {
      preparedCards.push({
        id: "experience",
        label: "ДОСВІД",
        title: "Акуратна та уважна робота",
        description: about.experience,
      });
    }

    if (about.specialization) {
      preparedCards.push({
        id: "specialization",
        label: "СПЕЦІАЛІЗАЦІЯ",
        title: "Напрями роботи",
        description: about.specialization,
      });
    }

    if (about.quote) {
      preparedCards.push({
        id: "quote",
        label: "ФІЛОСОФІЯ РОБОТИ",
        title: "Мій підхід",
        description: `«${about.quote}»`,
      });
    }

    return preparedCards;
  }, [about]);

  return (
    <section className="relative isolate min-h-screen w-full overflow-hidden pb-24 pt-32">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-[position:center_40%] bg-no-repeat sm:bg-[position:center_36%]"
        style={{
          backgroundImage: "url('/images/about-bg.png')",
        }}
      />

      <div className="pointer-events-none fixed inset-0 z-10 bg-[linear-gradient(180deg,rgba(252,248,245,0.68)_0%,rgba(252,248,245,0.50)_38%,rgba(252,248,245,0.64)_70%,rgba(252,248,245,0.84)_100%)]" />

      <div className="relative z-20 mx-auto w-full max-w-[980px] px-[10px]">
        {loading ? (
          <div
            style={{
              width: "100%",
              boxSizing: "border-box",
              borderRadius: "34px",
              background: "#ffffff",
              padding: "38px 30px",
              textAlign: "center",
              boxShadow:
                "0 22px 60px rgba(0,0,0,0.07)",
            }}
          >
            <Loader2
              className="mx-auto animate-spin"
              size={30}
              color="#b47e5d"
            />

            <p
              style={{
                marginTop: "16px",
                marginBottom: 0,
                fontWeight: 700,
                color: "#77716b",
              }}
            >
              Завантажуємо інформацію...
            </p>
          </div>
        ) : error ? (
          <div
            style={{
              width: "100%",
              boxSizing: "border-box",
              borderRadius: "34px",
              background: "#fff1f1",
              padding: "38px 30px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontWeight: 700,
                color: "#ef4444",
              }}
            >
              {error}
            </p>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "grid",
                width: "100%",
                gap: "24px",
              }}
            >
              {cards.map((card, index) => (
                <div
                  key={card.id}
                  style={{ display: "contents" }}
                >
                  <motion.article
                    initial={{
                      opacity: 0,
                      y: 18,
                      filter: "blur(8px)",
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    whileHover={{
                      y: -3,
                    }}
                    viewport={{
                      once: true,
                      margin: "-50px",
                    }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.04,
                      ease: "easeOut",
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      minHeight: "250px",
                      boxSizing: "border-box",
                      overflow: "hidden",
                      border: "none",
                      borderRadius: "34px",
                      background: "#ffffff",
                      padding: "26px 30px 32px",
                      textAlign: "left",
                      boxShadow:
                        "0 22px 60px rgba(0,0,0,0.07)",
                    }}
                  >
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
                      {card.label}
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
                        whiteSpace: "pre-line",
                        fontSize: "16px",
                        lineHeight: "1.75",
                        color: "#77716b",
                        overflowWrap: "break-word",
                      }}
                    >
                      {card.description}
                    </p>
                  </motion.article>

                  {card.id === "about" && (
                    <motion.article
                      initial={{
                        opacity: 0,
                        y: 18,
                        filter: "blur(8px)",
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                      }}
                      whileHover={{
                        y: -3,
                      }}
                      viewport={{
                        once: true,
                        margin: "-50px",
                      }}
                      transition={{
                        duration: 0.4,
                        delay: 0.04,
                        ease: "easeOut",
                      }}
                      className="w-full overflow-hidden rounded-[34px] bg-white p-3 shadow-[0_22px_60px_rgba(0,0,0,0.07)]"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[#fcf8f5]">
                        <Image
                          src="/images/about-master.png"
                          alt="Майстриня Mary Nails"
                          fill
                          priority
                          sizes="(max-width: 980px) 100vw, 980px"
                          className="object-cover object-center"
                        />
                      </div>
                    </motion.article>
                  )}
                </div>
              ))}
            </div>

            <a
              href="https://www.instagram.com/mary_.nails_studio"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-[34px] flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[#bd8060] px-6 py-4 text-[15px] font-extrabold text-white no-underline shadow-[0_18px_40px_rgba(174,115,84,0.28)] transition hover:-translate-y-1"
            >
              Перейти в Instagram
              <ArrowUpRight size={18} />
            </a>
          </>
        )}
      </div>
    </section>
  );
}