"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";

type ContactsSettings = {
  phone: string;
  instagram: string;
  address: string;
  mapUrl: string;
  workingHours: string;
  bookingText: string;

  showPhone: boolean;
  showInstagram: boolean;
  showAddress: boolean;
  showMap: boolean;
  showWorkingHours: boolean;
  showBookingText: boolean;
};

type TextFieldKey =
  | "phone"
  | "instagram"
  | "address"
  | "mapUrl"
  | "workingHours"
  | "bookingText";

type VisibilityFieldKey =
  | "showPhone"
  | "showInstagram"
  | "showAddress"
  | "showMap"
  | "showWorkingHours"
  | "showBookingText";

const AUTH_KEY = "mary-nails-admin-auth";

const defaultContacts: ContactsSettings = {
  phone: "",
  instagram:
    "https://www.instagram.com/mary_.nails_studio",
  address: "",
  mapUrl: "",
  workingHours: "",
  bookingText:
    "Запис через Instagram або форму на сайті",

  showPhone: true,
  showInstagram: true,
  showAddress: true,
  showMap: true,
  showWorkingHours: true,
  showBookingText: true,
};

const fields: {
  key: TextFieldKey;
  visibleKey: VisibilityFieldKey;
  label: string;
  placeholder: string;
  icon: typeof Phone;
  textarea?: boolean;
}[] = [
  {
    key: "phone",
    visibleKey: "showPhone",
    label: "Телефон",
    placeholder: "+380 99 123 45 67",
    icon: Phone,
  },
  {
    key: "instagram",
    visibleKey: "showInstagram",
    label: "Instagram",
    placeholder:
      "https://www.instagram.com/mary_.nails_studio",
    icon: ArrowUpRight,
  },
  {
    key: "address",
    visibleKey: "showAddress",
    label: "Адреса",
    placeholder: "Місто та адреса",
    icon: MapPin,
  },
  {
    key: "mapUrl",
    visibleKey: "showMap",
    label: "Google Maps",
    placeholder: "https://maps.app.goo.gl/...",
    icon: MapPin,
  },
  {
    key: "workingHours",
    visibleKey: "showWorkingHours",
    label: "Графік роботи",
    placeholder: "Пн–Сб 10:00–18:00",
    icon: Clock3,
  },
  {
    key: "bookingText",
    visibleKey: "showBookingText",
    label: "Текст запису",
    placeholder:
      "Запис через Instagram або форму на сайті",
    icon: Sparkles,
    textarea: true,
  },
];

function parseBoolean(
  value: unknown,
  fallback = true
) {
  if (typeof value === "boolean") {
    return value;
  }

  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return fallback;
  }

  const normalized = String(value)
    .trim()
    .toLowerCase();

  if (
    normalized === "false" ||
    normalized === "0" ||
    normalized === "no" ||
    normalized === "ні"
  ) {
    return false;
  }

  return true;
}

export default function ContactsAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);

  const [contacts, setContacts] =
    useState<ContactsSettings>(defaultContacts);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const auth =
      localStorage.getItem(AUTH_KEY);

    if (auth !== "true") {
      router.replace("/admin/login");
      return;
    }

    const timer = window.setTimeout(() => {
      setAllowed(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [router]);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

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

      const settings = result.settings || {};

      setContacts({
        phone: String(settings.phone || ""),
        instagram: String(
          settings.instagram ||
            defaultContacts.instagram
        ),
        address: String(
          settings.address || ""
        ),
        mapUrl: String(
          settings.mapUrl || ""
        ),
        workingHours: String(
          settings.workingHours || ""
        ),
        bookingText: String(
          settings.bookingText ||
            defaultContacts.bookingText
        ),

        showPhone: parseBoolean(
          settings.showPhone
        ),
        showInstagram: parseBoolean(
          settings.showInstagram
        ),
        showAddress: parseBoolean(
          settings.showAddress
        ),
        showMap: parseBoolean(
          settings.showMap
        ),
        showWorkingHours: parseBoolean(
          settings.showWorkingHours
        ),
        showBookingText: parseBoolean(
          settings.showBookingText
        ),
      });
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Помилка завантаження контактів.";

      setError(message);
      setContacts(defaultContacts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadContacts();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [allowed, loadContacts]);

  function updateTextField(
    key: TextFieldKey,
    value: string
  ) {
    setContacts((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
    setSuccess("");
  }

  function toggleVisibility(
    key: VisibilityFieldKey
  ) {
    setContacts((current) => ({
      ...current,
      [key]: !current[key],
    }));

    setError("");
    setSuccess("");
  }

  async function saveContacts() {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const preparedContacts: ContactsSettings = {
        phone: contacts.phone.trim(),
        instagram:
          contacts.instagram.trim(),
        address: contacts.address.trim(),
        mapUrl: contacts.mapUrl.trim(),
        workingHours:
          contacts.workingHours.trim(),
        bookingText:
          contacts.bookingText.trim(),

        showPhone: contacts.showPhone,
        showInstagram:
          contacts.showInstagram,
        showAddress: contacts.showAddress,
        showMap: contacts.showMap,
        showWorkingHours:
          contacts.showWorkingHours,
        showBookingText:
          contacts.showBookingText,
      };

      const response = await fetch(
        "/api/settings",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            settings: preparedContacts,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Не вдалося зберегти контакти."
        );
      }

      setContacts(preparedContacts);
      setSuccess(
        "Контакти та налаштування видимості збережено."
      );
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Помилка збереження контактів.";

      setError(message);
    } finally {
      setSaving(false);
    }
  }

  if (!allowed) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#fcf8f5] px-[10px] py-6 sm:py-10">
      <div className="mx-auto w-full max-w-[980px]">
        <Link
          href="/admin"
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-[#352b27] no-underline shadow-[0_16px_40px_rgba(0,0,0,0.06)]"
        >
          <ArrowLeft size={18} />
          Назад в адмінку
        </Link>

        <section className="mt-6 rounded-[34px] bg-white p-[30px] shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
          <p className="m-0 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
            MARY NAILS ADMIN
          </p>

          <h1 className="mb-0 mt-4 text-[clamp(44px,10vw,68px)] font-extrabold leading-[0.96] tracking-[-0.065em] text-[#352b27]">
            Контакти
          </h1>

          <p className="mb-0 mt-5 max-w-[720px] text-[16px] leading-[1.75] text-[#77716b]">
            Редагуйте контактні дані та
            окремо обирайте, які поля потрібно
            показувати на сайті.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                void saveContacts()
              }
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border-none bg-[#bd8060] px-5 text-sm font-extrabold text-white shadow-[0_18px_40px_rgba(174,115,84,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? "Зберігаємо..."
                : "Зберегти"}
            </button>

            <button
              type="button"
              onClick={() =>
                void loadContacts()
              }
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-[#fcf8f5] px-5 text-sm font-extrabold text-[#352b27] disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Оновити
            </button>
          </div>

          {success && (
            <div className="mt-5 rounded-[22px] bg-emerald-50 px-5 py-4">
              <p className="m-0 text-sm font-bold text-emerald-700">
                {success}
              </p>
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-[22px] bg-red-50 px-5 py-4">
              <p className="m-0 text-sm font-bold text-red-500">
                {error}
              </p>
            </div>
          )}
        </section>

        {loading ? (
          <section className="mt-6 rounded-[34px] bg-white p-12 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <Loader2
              size={28}
              className="mx-auto animate-spin text-[#b47e5d]"
            />

            <p className="mb-0 mt-4 text-sm font-bold text-[#77716b]">
              Завантаження контактів...
            </p>
          </section>
        ) : (
          <section className="mt-6 grid gap-6">
            {fields.map(
              ({
                key,
                visibleKey,
                label,
                placeholder,
                icon: Icon,
                textarea,
              }) => {
                const visible =
                  contacts[visibleKey];

                return (
                  <article
                    key={key}
                    className="rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fcf8f5] text-[#b47e5d]">
                          <Icon size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                            Контактне поле
                          </p>

                          <h2 className="mb-0 mt-1 break-words text-[23px] font-bold tracking-[-0.04em] text-[#352b27]">
                            {label}
                          </h2>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          toggleVisibility(
                            visibleKey
                          )
                        }
                        aria-label={
                          visible
                            ? `Сховати ${label}`
                            : `Показати ${label}`
                        }
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition ${
                          visible
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-100 bg-red-50 text-red-500"
                        }`}
                      >
                        {visible ? (
                          <Eye size={18} />
                        ) : (
                          <EyeOff size={18} />
                        )}
                      </button>
                    </div>

                    <label className="mt-6 block">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                        Значення
                      </span>

                      {textarea ? (
                        <textarea
                          value={contacts[key]}
                          placeholder={placeholder}
                          rows={5}
                          onChange={(event) =>
                            updateTextField(
                              key,
                              event.target.value
                            )
                          }
                          className="mt-3 min-h-[130px] w-full resize-y rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 py-4 text-[15px] font-semibold leading-7 text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
                        />
                      ) : (
                        <input
                          value={contacts[key]}
                          placeholder={placeholder}
                          onChange={(event) =>
                            updateTextField(
                              key,
                              event.target.value
                            )
                          }
                          className="mt-3 min-h-[56px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[15px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
                        />
                      )}
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        toggleVisibility(
                          visibleKey
                        )
                      }
                      className={`mt-5 flex min-h-[54px] w-full items-center justify-between rounded-[20px] border px-5 text-sm font-extrabold transition ${
                        visible
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-red-100 bg-red-50 text-red-500"
                      }`}
                    >
                      <span>
                        {visible
                          ? "Показується на сайті"
                          : "Приховано на сайті"}
                      </span>

                      {visible ? (
                        <Eye size={18} />
                      ) : (
                        <EyeOff size={18} />
                      )}
                    </button>
                  </article>
                );
              }
            )}
          </section>
        )}
      </div>
    </main>
  );
}