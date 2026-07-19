"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";

import BookingModal from "@/components/common/BookingModal";

type RawPriceItem = {
  id?: string;
  category?: string;
  title?: string;
  label?: string;
  price?: string | number;
  order?: number | string;
  active?: boolean | string | number;
};

type PriceItem = {
  id: string;
  category: string;
  title: string;
  label: string;
  price: string;
  order: number;
  active: boolean;
};

type SelectedCategory = {
  category: string;
  items: PriceItem[];
};

function isActiveValue(value: unknown) {
  if (value === undefined || value === null || value === "") {
    return true;
  }

  if (typeof value === "boolean") {
    return value;
  }

  const normalized = String(value).trim().toLowerCase();

  return !(
    normalized === "false" ||
    normalized === "0" ||
    normalized === "no" ||
    normalized === "ні"
  );
}

function getPriceNumber(value: string) {
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  const match = normalized.match(/\d+(?:\.\d+)?/);

  return match ? Number(match[0]) : 0;
}

function getPriceFrom(items: PriceItem[]) {
  const prices = items
    .map((item) => getPriceNumber(item.price))
    .filter((price) => price > 0);

  if (prices.length === 0) {
    return "Ціну уточнюйте";
  }

  const minimumPrice = Math.min(...prices);

  return `Вартість послуг від ${minimumPrice.toLocaleString(
    "uk-UA"
  )} грн.`;
}

function getItemTitle(item: PriceItem) {
  const title = item.title.trim();
  const label = item.label.trim();

  if (title && label) {
    return `${title} — ${label}`;
  }

  return title || label || "Послуга";
}

export default function PricesPreview() {
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<SelectedCategory | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingServiceTitle, setBookingServiceTitle] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPrices() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/prices", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Не вдалося завантажити прайс."
          );
        }

        if (cancelled) {
          return;
        }

        const rawPrices: RawPriceItem[] = Array.isArray(
          result.prices
        )
          ? result.prices
          : [];

        const preparedPrices: PriceItem[] = rawPrices
          .map((item, index) => ({
            id:
              String(item.id || "").trim() ||
              `price-${index}`,
            category:
              String(item.category || "").trim() ||
              "Інші послуги",
            title: String(item.title || "").trim(),
            label: String(item.label || "").trim(),
            price: String(item.price || "").trim(),
            order: Number(item.order) || index + 1,
            active: isActiveValue(item.active),
          }))
          .filter(
            (item) =>
              item.active &&
              (item.title || item.label) &&
              item.price
          )
          .sort(
            (first, second) => first.order - second.order
          );

        setPrices(preparedPrices);
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Помилка завантаження прайсу.";

          setError(message);
          setPrices([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadPrices();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedCategory) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedCategory]);

  const groupedPrices = useMemo(() => {
    const groups = new Map<string, PriceItem[]>();

    prices.forEach((item) => {
      const category = item.category || "Інші послуги";
      const currentItems = groups.get(category) || [];

      currentItems.push(item);
      groups.set(category, currentItems);
    });

    return Array.from(groups.entries());
  }, [prices]);

  function openBooking(item?: PriceItem) {
    setBookingServiceTitle(
      item ? getItemTitle(item) : ""
    );

    setSelectedCategory(null);
    setBookingOpen(true);
  }

  return (
    <>
      <section className="relative isolate min-h-screen w-full pb-[72px]">
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-[position:center_42%] bg-no-repeat sm:bg-[position:center_38%]"
          style={{
            backgroundImage: "url('/images/prices-bg.png')",
          }}
        />

        <div className="pointer-events-none fixed inset-0 z-10 bg-[linear-gradient(180deg,rgba(252,248,245,0.68)_0%,rgba(252,248,245,0.50)_36%,rgba(252,248,245,0.62)_68%,rgba(252,248,245,0.82)_100%)]" />

        <div className="relative z-20 w-full">
          {loading ? (
            <div
              style={{
                width: "100%",
                boxSizing: "border-box",
                borderRadius: "34px",
                background: "#ffffff",
                padding: "38px 30px",
                textAlign: "center",
                boxShadow: "0 22px 60px rgba(0,0,0,0.07)",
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
                Завантажуємо прайс...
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
          ) : groupedPrices.length === 0 ? (
            <div
              style={{
                width: "100%",
                boxSizing: "border-box",
                borderRadius: "34px",
                background: "#ffffff",
                padding: "38px 30px",
                textAlign: "center",
                boxShadow: "0 22px 60px rgba(0,0,0,0.07)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#77716b",
                }}
              >
                Прайс скоро зʼявиться.
              </p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                width: "100%",
                gap: "24px",
              }}
            >
              {groupedPrices.map(
                ([category, items], index) => (
                  <motion.button
                    key={category}
                    type="button"
                    onClick={() =>
                      setSelectedCategory({
                        category,
                        items,
                      })
                    }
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
                      boxSizing: "border-box",
                      overflow: "hidden",
                      border: "none",
                      borderRadius: "34px",
                      background: "#ffffff",
                      padding: "26px 30px 32px",
                      textAlign: "left",
                      cursor: "pointer",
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
                      MARY NAILS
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
                      {category}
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
                      {getPriceFrom(items)}
                    </p>
                  </motion.button>
                )
              )}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCategory(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px",
              background: "rgba(43,32,28,0.42)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 35,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 35,
                scale: 0.96,
              }}
              transition={{
                duration: 0.28,
                ease: "easeOut",
              }}
              onClick={(event) => event.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: "820px",
                maxHeight: "88vh",
                overflowY: "auto",
                borderRadius: "34px",
                background: "#ffffff",
                boxShadow:
                  "0 30px 100px rgba(0,0,0,0.25)",
              }}
            >
              <div
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "24px 24px 30px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "18px",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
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
                      MARY NAILS
                    </p>

                    <h2
                      style={{
                        marginTop: "14px",
                        marginBottom: 0,
                        fontSize:
                          "clamp(30px, 8vw, 44px)",
                        lineHeight: "1.08",
                        fontWeight: 800,
                        letterSpacing: "-0.06em",
                        color: "#2b2826",
                        overflowWrap: "break-word",
                      }}
                    >
                      {selectedCategory.category}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedCategory(null)
                    }
                    aria-label="Закрити прайс"
                    style={{
                      display: "flex",
                      width: "46px",
                      height: "46px",
                      flexShrink: 0,
                      alignItems: "center",
                      justifyContent: "center",
                      border: "none",
                      borderRadius: "999px",
                      background: "#f8eee9",
                      color: "#352b27",
                      cursor: "pointer",
                    }}
                  >
                    <X size={22} />
                  </button>
                </div>

                <p
                  style={{
                    marginTop: "22px",
                    marginBottom: 0,
                    fontSize: "17px",
                    lineHeight: "1.75",
                    fontWeight: 600,
                    color: "#817169",
                  }}
                >
                  Обери послугу, щоб перейти до запису.
                </p>

                <div
                  style={{
                    display: "grid",
                    gap: "10px",
                    marginTop: "26px",
                    borderRadius: "28px",
                    background: "#fcf8f5",
                    padding: "14px",
                  }}
                >
                  {selectedCategory.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openBooking(item)}
                      style={{
                        display: "grid",
                        width: "100%",
                        minHeight: "72px",
                        gridTemplateColumns:
                          "minmax(0, 1fr) auto",
                        alignItems: "center",
                        gap: "16px",
                        border: "none",
                        borderRadius: "20px",
                        background: "#ffffff",
                        padding: "14px 16px",
                        textAlign: "left",
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          minWidth: 0,
                          fontSize: "14px",
                          lineHeight: "1.45",
                          fontWeight: 700,
                          color: "#352b27",
                          overflowWrap: "break-word",
                        }}
                      >
                        {getItemTitle(item)}
                      </span>

                      <span
                        style={{
                          flexShrink: 0,
                          fontSize: "14px",
                          fontWeight: 800,
                          color: "#b47e5d",
                          textAlign: "right",
                        }}
                      >
                        {item.price}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => openBooking()}
                  style={{
                    display: "flex",
                    width: "100%",
                    minHeight: "54px",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: "18px",
                    border: "none",
                    borderRadius: "999px",
                    background: "#bd8060",
                    padding: "15px 24px",
                    fontSize: "15px",
                    fontWeight: 800,
                    color: "#ffffff",
                    cursor: "pointer",
                    boxShadow:
                      "0 18px 40px rgba(174,115,84,0.28)",
                  }}
                >
                  Записатися
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialServiceTitle={bookingServiceTitle}
      />
    </>
  );
}