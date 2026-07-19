"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";

import BookingModal from "@/components/common/BookingModal";

type RawService = {
  id?: string;
  title?: string;
  shortDescription?: string;
  fullDescription?: string;
  benefits?: string[] | string;
  priceFrom?: string;
  order?: number | string;
  active?: boolean | string | number;
};

type ServiceItem = {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  benefits: string[];
  priceFrom: string;
  order: number;
  active: boolean;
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

function normalizeBenefits(value: string[] | string | undefined) {
  if (Array.isArray(value)) {
    return value
      .map((benefit) => String(benefit).trim())
      .filter(Boolean);
  }

  return String(value || "")
    .split(/[|;\n]/)
    .map((benefit) => benefit.trim())
    .filter(Boolean);
}

function isConsultation(title: string) {
  return title.toLowerCase().includes("консультац");
}

export default function ServicesSection() {
  const [services, setServices] = useState<ServiceItem[]>([]);

  const [selectedService, setSelectedService] =
    useState<ServiceItem | null>(null);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingServiceTitle, setBookingServiceTitle] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/services", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Не вдалося завантажити послуги."
          );
        }

        if (cancelled) {
          return;
        }

        const rawServices: RawService[] = Array.isArray(result.services)
          ? result.services
          : [];

        const preparedServices: ServiceItem[] = rawServices
          .map((service, index) => ({
            id:
              String(service.id || "").trim() ||
              `service-${index}`,
            title: String(service.title || "").trim(),
            shortDescription: String(
              service.shortDescription || ""
            ).trim(),
            fullDescription: String(
              service.fullDescription || ""
            ).trim(),
            benefits: normalizeBenefits(service.benefits),
            priceFrom: String(service.priceFrom || "").trim(),
            order: Number(service.order) || index + 1,
            active: isActiveValue(service.active),
          }))
          .filter((service) => service.title && service.active)
          .sort((first, second) => first.order - second.order);

        setServices(preparedServices);
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Помилка завантаження послуг.";

          setError(message);
          setServices([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadServices();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedService) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedService]);

  const visibleServices = useMemo(() => services, [services]);

  function openBookingForService(service?: ServiceItem) {
    if (service && !isConsultation(service.title)) {
      setBookingServiceTitle(service.title);
    } else {
      setBookingServiceTitle("");
    }

    setBookingOpen(true);
  }

  return (
    <>
      <section className="relative isolate min-h-screen w-full overflow-hidden bg-[#fcf8f5]">
        {/* Зафіксоване фонове фото */}
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-[position:center_40%] bg-no-repeat sm:bg-[position:center_35%]"
          style={{
            backgroundImage: "url('/images/services-bg.png')",
          }}
        />

        {/* Світлий шар поверх фото */}
        <div className="pointer-events-none fixed inset-0 z-10 bg-[linear-gradient(180deg,rgba(252,248,245,0.68)_0%,rgba(252,248,245,0.52)_35%,rgba(252,248,245,0.66)_68%,rgba(252,248,245,0.82)_100%)]" />

        <div className="pointer-events-none fixed inset-0 z-10 bg-[#fcf8f5]/6" />

        <div className="pointer-events-none absolute -left-[180px] top-[60px] z-10 h-[400px] w-[400px] rounded-full bg-[#eedbd1]/55 blur-[110px]" />

        <div className="pointer-events-none absolute -right-[180px] top-[600px] z-10 h-[430px] w-[430px] rounded-full bg-[#e6c9bb]/35 blur-[120px]" />

        <div className="relative z-20 mx-auto w-full max-w-[980px] px-[10px] pb-24 pt-32">
          <motion.div
            initial={{
              opacity: 0,
              y: 18,
              filter: "blur(8px)",
            }}
            animate={{
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
            }}
            transition={{
              duration: 0.45,
            }}
            className="w-full rounded-[34px] border border-[#c99b7a]/20 bg-white/90 p-[30px] shadow-[0_22px_60px_rgba(83,55,42,0.09)] backdrop-blur-xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c99b7a]/20 bg-[#fffaf7] px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
              <Sparkles size={15} />
              MARY NAILS
            </div>

            <h1 className="mb-0 mt-[18px] text-[clamp(46px,10vw,72px)] font-extrabold leading-[0.96] tracking-[-0.065em] text-[#352b27]">
              Послуги
            </h1>

            <p className="mb-0 mt-4 max-w-[650px] text-[17px] font-semibold leading-[1.7] text-[#817169]">
              Акуратний манікюр, професійне покриття, сучасний дизайн та
              дбайливий догляд за нігтями.
            </p>

            <button
              type="button"
              onClick={() => openBookingForService()}
              className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full border-none bg-[#bd8060] px-6 py-4 text-[15px] font-extrabold text-white shadow-[0_18px_40px_rgba(174,115,84,0.28)] transition hover:-translate-y-1"
            >
              <CalendarDays size={18} />
              Записатися
              <ArrowUpRight size={18} />
            </button>
          </motion.div>

          <section className="mt-6 w-full">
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
                  Завантажуємо послуги...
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
            ) : visibleServices.length === 0 ? (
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
                  Послуги скоро зʼявляться.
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
                {visibleServices.map((service, index) => (
                  <motion.button
                    key={service.id}
                    type="button"
                    onClick={() => setSelectedService(service)}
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
                      boxShadow: "0 22px 60px rgba(0,0,0,0.07)",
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
                      {service.title}
                    </h2>

                    {service.shortDescription && (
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
                        {service.shortDescription}
                      </p>
                    )}
                  </motion.button>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>

      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedService(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px",
              background: "rgba(43, 32, 28, 0.42)",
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
                boxShadow: "0 30px 100px rgba(0,0,0,0.25)",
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
                        fontSize: "clamp(30px, 8vw, 44px)",
                        lineHeight: "1.08",
                        fontWeight: 800,
                        letterSpacing: "-0.06em",
                        color: "#2b2826",
                        overflowWrap: "break-word",
                      }}
                    >
                      {selectedService.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    aria-label="Закрити послугу"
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

                {selectedService.shortDescription && (
                  <p
                    style={{
                      marginTop: "22px",
                      marginBottom: 0,
                      fontSize: "17px",
                      lineHeight: "1.75",
                      fontWeight: 600,
                      color: "#817169",
                      overflowWrap: "break-word",
                    }}
                  >
                    {selectedService.shortDescription}
                  </p>
                )}

                {(selectedService.fullDescription ||
                  selectedService.benefits.length > 0) && (
                  <div
                    style={{
                      marginTop: "26px",
                      borderRadius: "28px",
                      background: "#fcf8f5",
                      padding: "24px",
                    }}
                  >
                    {selectedService.fullDescription && (
                      <p
                        style={{
                          margin: 0,
                          whiteSpace: "pre-line",
                          fontSize: "16px",
                          lineHeight: "1.9",
                          color: "#5f5954",
                          overflowWrap: "break-word",
                        }}
                      >
                        {selectedService.fullDescription}
                      </p>
                    )}

                    {selectedService.benefits.length > 0 && (
                      <div
                        style={{
                          display: "grid",
                          gap: "10px",
                          marginTop: selectedService.fullDescription
                            ? "22px"
                            : "0",
                        }}
                      >
                        {selectedService.benefits.map(
                          (benefit, index) => (
                            <div
                              key={`${benefit}-${index}`}
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "10px",
                                borderRadius: "18px",
                                background: "#ffffff",
                                padding: "12px 16px",
                                fontSize: "15px",
                                lineHeight: "1.45",
                                fontWeight: 700,
                                color: "#352b27",
                              }}
                            >
                              <span
                                style={{
                                  display: "flex",
                                  width: "24px",
                                  height: "24px",
                                  flexShrink: 0,
                                  alignItems: "center",
                                  justifyContent: "center",
                                  borderRadius: "999px",
                                  background: "#f2dfd5",
                                  color: "#b47e5d",
                                }}
                              >
                                <Check size={14} />
                              </span>

                              <span>{benefit}</span>
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}

                {!isConsultation(selectedService.title) && (
                  <button
                    type="button"
                    onClick={() => {
                      openBookingForService(selectedService);
                      setSelectedService(null);
                    }}
                    style={{
                      display: "flex",
                      width: "100%",
                      minHeight: "54px",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      marginTop: "26px",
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
                    Записатися на послугу
                    <ArrowUpRight size={18} />
                  </button>
                )}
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