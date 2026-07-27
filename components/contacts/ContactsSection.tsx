"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Camera,
  Clock3,
  Loader2,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";

type BooleanValue = boolean | string | number;

type Settings = {
  phone?: string;
  instagram?: string;
  address?: string;
  mapUrl?: string;
  workingHours?: string;
  schedule?: string;
  bookingText?: string;

  showPhone?: BooleanValue;
  showInstagram?: BooleanValue;
  showAddress?: BooleanValue;
  showMap?: BooleanValue;
  showWorkingHours?: BooleanValue;
  showBookingText?: BooleanValue;
  showBooking?: BooleanValue;
};

type ContactCardProps = {
  icon: ReactNode;
  label: string;
  title: string;
  text?: ReactNode;
  index: number;
  href?: string;
  external?: boolean;
  onClick?: () => void;
};

const DEFAULT_INSTAGRAM =
  "https://www.instagram.com/mary_.nails_studio";

const DEFAULT_BOOKING_TEXT =
  "Запис через Instagram або форму на сайті.";

function toBoolean(
  value: BooleanValue | undefined,
  fallback = true
) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return fallback;
  }

  if (typeof value === "boolean") {
    return value;
  }

  const normalized = String(value)
    .trim()
    .toLowerCase();

  return !(
    normalized === "false" ||
    normalized === "0" ||
    normalized === "no" ||
    normalized === "ні"
  );
}

function getInstagramName(value?: string) {
  if (!value) {
    return "@mary_.nails_studio";
  }

  let clean = value.trim();

  clean = clean
    .replace("https://www.instagram.com/", "")
    .replace("https://instagram.com/", "")
    .replace("http://www.instagram.com/", "")
    .replace("http://instagram.com/", "")
    .replace("www.instagram.com/", "")
    .replace("instagram.com/", "");

  clean = clean
    .split("?")[0]
    .split("/")[0]
    .trim();

  if (!clean) {
    return "@mary_.nails_studio";
  }

  return clean.startsWith("@")
    ? clean
    : `@${clean}`;
}

function getInstagramUrl(value?: string) {
  if (!value) {
    return DEFAULT_INSTAGRAM;
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }

  const username = getInstagramName(value).replace(
    "@",
    ""
  );

  return `https://www.instagram.com/${username}`;
}

function getPhoneHref(phone?: string) {
  if (!phone) {
    return "";
  }

  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export default function ContactsSection() {
  const [settings, setSettings] =
    useState<Settings>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/settings",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Не вдалося завантажити контакти."
          );
        }

        if (!cancelled) {
          setSettings(result.settings || {});
        }
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Помилка завантаження контактів.";

          setError(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  const phone = settings.phone?.trim() || "";
  const address = settings.address?.trim() || "";

  const workingHours =
    settings.workingHours?.trim() ||
    settings.schedule?.trim() ||
    "";

  const instagram =
    settings.instagram?.trim() ||
    DEFAULT_INSTAGRAM;

  const bookingText =
    settings.bookingText?.trim() ||
    DEFAULT_BOOKING_TEXT;

  const instagramName = useMemo(
    () => getInstagramName(instagram),
    [instagram]
  );

  const instagramUrl = useMemo(
    () => getInstagramUrl(instagram),
    [instagram]
  );

  const mapUrl =
    settings.mapUrl?.trim() ||
    (address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          address
        )}`
      : "");

  const showPhone = toBoolean(
    settings.showPhone,
    true
  );

  const showInstagram = toBoolean(
    settings.showInstagram,
    true
  );

  const showAddress = toBoolean(
    settings.showAddress,
    true
  );

  const showMap = toBoolean(
    settings.showMap,
    true
  );

  const showWorkingHours = toBoolean(
    settings.showWorkingHours,
    true
  );

  const showBookingText = toBoolean(
    settings.showBookingText ??
      settings.showBooking,
    true
  );

  const hasVisibleContacts =
    (showPhone && Boolean(phone)) ||
    (showInstagram && Boolean(instagram)) ||
    (showAddress && Boolean(address)) ||
    (showMap && Boolean(mapUrl)) ||
    (showWorkingHours &&
      Boolean(workingHours)) ||
    showBookingText;

  return (
    <section className="relative isolate min-h-screen w-full overflow-hidden pb-24">
      {/* MOBILE BACKGROUND */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat md:hidden"
        style={{
          backgroundImage:
            "url('/images/contacts-bg-mobile.png')",
        }}
      />

      {/* DESKTOP BACKGROUND */}
      <div
        className="pointer-events-none fixed inset-0 z-0 hidden bg-cover bg-[position:center_42%] bg-no-repeat md:block"
        style={{
          backgroundImage:
            "url('/images/contacts-bg.png')",
        }}
      />

      {/* LIGHT OVERLAY */}
      <div className="pointer-events-none fixed inset-0 z-10 bg-white/20" />

      {/* MAIN CONTENT */}
      <div className="relative z-20 mx-auto w-full max-w-[760px] px-[20px] pb-20 pt-[184px] md:px-[30px] md:pt-40">
        {loading ? (
          <StatusCard>
            <Loader2
              size={28}
              className="mx-auto animate-spin text-[#b47e5d]"
            />

            <p className="mb-0 mt-4 text-sm font-bold text-[#77716b]">
              Завантажуємо контакти...
            </p>
          </StatusCard>
        ) : error ? (
          <div className="w-full rounded-[34px] bg-red-50 px-6 py-8 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <p className="m-0 text-sm font-bold text-red-500">
              {error}
            </p>
          </div>
        ) : !hasVisibleContacts ? (
          <StatusCard>
            <p className="m-0 text-[14px] font-semibold text-[#77716b]">
              Контактна інформація скоро зʼявиться.
            </p>
          </StatusCard>
        ) : (
          <div
  style={{
    display: "grid",
    width: "100%",
    gap: "24px",
  }}
>
            {/* CONTACTS INTRO CARD */}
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
    ease: "easeOut",
  }}
  style={{
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    overflow: "hidden",
    border: "none",
    borderRadius: "34px",
    background: "rgba(255,255,255,0.96)",
    padding: "26px 30px 32px",
    textAlign: "left",
    boxShadow: "0 22px 60px rgba(0,0,0,0.07)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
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

  <h1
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
    Контакти
  </h1>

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
    Буду рада відповісти на ваші запитання, допомогти з вибором
    послуги та записом на зручний час.
  </p>
</motion.article>

            {/* PHONE */}
            {showPhone && phone && (
              <ContactCard
                index={0}
                icon={<Phone size={21} />}
                label="Телефон"
                title={phone}
                text={
                  <span>
                    Viber
                    <span className="mx-2 text-[#b47e5d]">
                      •
                    </span>
                    Telegram
                    <span className="mx-2 text-[#b47e5d]">
                      •
                    </span>
                    WhatsApp
                  </span>
                }
                href={getPhoneHref(phone)}
              />
            )}

            {/* INSTAGRAM */}
            {showInstagram && instagram && (
              <ContactCard
                index={1}
                icon={
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="5"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle
      cx="12"
      cy="12"
      r="4"
      stroke="currentColor"
      strokeWidth="2"
    />
    <circle
      cx="17.5"
      cy="6.5"
      r="1"
      fill="currentColor"
    />
  </svg>
}
                label="Instagram"
                title={instagramName}
                text="Підписуйтеся на новинки та роботи"
                href={instagramUrl}
                external
              />
            )}

            {/* ADDRESS */}
            {showAddress && address && (
              <ContactCard
                index={2}
                icon={<MapPin size={21} />}
                label="Адреса"
                title={address}
                text="Точну адресу надам після запису"
                href={
                  showMap && mapUrl
                    ? mapUrl
                    : undefined
                }
                external={Boolean(
                  showMap && mapUrl
                )}
              />
            )}

            {/* MAP */}
            {showMap &&
              mapUrl &&
              (!showAddress || !address) && (
                <ContactCard
                  index={3}
                  icon={<Navigation size={21} />}
                  label="Адреса"
                  title="Відкрити Google Maps"
                  text="Побудувати маршрут до майстрині"
                  href={mapUrl}
                  external
                />
              )}

            {/* WORKING HOURS */}
            {showWorkingHours &&
              workingHours && (
                <ContactCard
                  index={4}
                  icon={<Clock3 size={21} />}
                  label="Графік роботи"
                  title={workingHours}
                  text="Неділя — вихідний"
                />
              )}

            {/* BOOKING */}
            {showBookingText && (
              <ContactCard
                index={5}
                icon={<CalendarDays size={21} />}
                label="Як записатися"
                title="Напишіть у зручний месенджер"
                text={bookingText}
                onClick={() =>
                  window.dispatchEvent(
                    new Event("open-booking")
                  )
                }
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function StatusCard({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="w-full rounded-[34px] bg-white/95 px-7 py-9 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)] backdrop-blur-md">
      {children}
    </div>
  );
}

function ContactCard({
  icon,
  label,
  title,
  text,
  index,
  href,
  external = false,
  onClick,
}: ContactCardProps) {
  const content = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "60px",
          height: "60px",
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "999px",
          background: "#f8eee9",
          color: "#b47e5d",
        }}
      >
        {icon}
      </div>

      <div
        style={{
          minWidth: 0,
          flex: 1,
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
          {label}
        </p>

        <h2
          style={{
            marginTop: "8px",
            marginBottom: 0,
            fontSize: "22px",
            lineHeight: "1.25",
            fontWeight: 700,
            letterSpacing: "-0.045em",
            color: "#2b2826",
            overflowWrap: "break-word",
          }}
        >
          {title}
        </h2>

        {text && (
          <div
            style={{
              marginTop: "7px",
              fontSize: "14px",
              lineHeight: "1.5",
              color: "#77716b",
              overflowWrap: "break-word",
            }}
          >
            {text}
          </div>
        )}
      </div>
    </div>
  );

  const animation = {
    initial: {
      opacity: 0,
      y: 18,
      filter: "blur(8px)",
    },
    whileInView: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
    },
    whileHover: {
      y: -3,
    },
    viewport: {
      once: true,
      margin: "-50px",
    },
    transition: {
      duration: 0.4,
      delay: index * 0.04,
      ease: "easeOut" as const,
    },
  };

  const cardStyle = {
    display: "block",
    width: "100%",
    boxSizing: "border-box" as const,
    overflow: "hidden",
    border: "none",
    borderRadius: "34px",
    background: "rgba(255,255,255,0.96)",
    padding: "26px 30px 32px",
    textAlign: "left" as const,
    boxShadow: "0 22px 60px rgba(0,0,0,0.07)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
  };

  if (href) {
    return (
      <motion.a
        {...animation}
        href={href}
        target={external ? "_blank" : undefined}
        rel={
          external
            ? "noopener noreferrer"
            : undefined
        }
        style={cardStyle}
      >
        {content}
      </motion.a>
    );
  }

  if (onClick) {
    return (
      <motion.button
        {...animation}
        type="button"
        onClick={onClick}
        style={{
          ...cardStyle,
          cursor: "pointer",
        }}
      >
        {content}
      </motion.button>
    );
  }

  return (
    <motion.article
      {...animation}
      style={cardStyle}
    >
      {content}
    </motion.article>
  );
}