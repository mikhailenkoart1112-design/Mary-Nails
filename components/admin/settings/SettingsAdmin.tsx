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
  Globe,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";

type EditableSettings = {
  siteName: string;
  heroLabel: string;
};

type AllSettings = Record<string, unknown>;

const AUTH_KEY = "mary-nails-admin-auth";

const defaultSettings: EditableSettings = {
  siteName: "Mary Nails",
  heroLabel: "Манікюр • Покриття • Дизайн",
};

export default function SettingsAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);

  const [settings, setSettings] =
    useState<EditableSettings>(defaultSettings);

  const [allSettings, setAllSettings] =
    useState<AllSettings>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const auth = localStorage.getItem(AUTH_KEY);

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

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/settings", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Не вдалося завантажити налаштування."
        );
      }

      const loadedSettings: AllSettings =
        result.settings &&
        typeof result.settings === "object"
          ? result.settings
          : {};

      setAllSettings(loadedSettings);

      setSettings({
        siteName:
          String(loadedSettings.siteName || "").trim() ||
          defaultSettings.siteName,

        heroLabel:
          String(loadedSettings.heroLabel || "").trim() ||
          defaultSettings.heroLabel,
      });
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Помилка завантаження налаштувань.";

      setError(message);
      setSettings(defaultSettings);
      setAllSettings({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadSettings();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [allowed, loadSettings]);

  function updateField(
    key: keyof EditableSettings,
    value: string
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function saveSettings() {
    const preparedSettings: EditableSettings = {
      siteName:
        settings.siteName.trim() ||
        defaultSettings.siteName,

      heroLabel:
        settings.heroLabel.trim() ||
        defaultSettings.heroLabel,
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const mergedSettings = {
        ...allSettings,
        ...preparedSettings,
      };

      const response = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          settings: mergedSettings,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Не вдалося зберегти налаштування."
        );
      }

      setSettings(preparedSettings);
      setAllSettings(mergedSettings);
      setSuccess("Налаштування успішно збережено.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Помилка збереження налаштувань.";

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
            Налаштування
          </h1>

          <p className="mb-0 mt-5 max-w-[700px] text-[16px] leading-[1.75] text-[#77716b]">
            Тут можна змінити назву сайту та
            короткий напис для головного екрана.
            Контактні дані редагуються в окремому
            розділі «Контакти».
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => void saveSettings()}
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

              {saving ? "Зберігаємо..." : "Зберегти"}
            </button>

            <button
              type="button"
              onClick={() => void loadSettings()}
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
              Завантаження налаштувань...
            </p>
          </section>
        ) : (
          <section className="mt-6 grid gap-6">
            <article className="rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8eee9] text-[#b47e5d]">
                <Globe size={20} />
              </div>

              <label className="mt-6 block">
                <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                  Назва сайту
                </span>

                <input
                  value={settings.siteName}
                  onChange={(event) =>
                    updateField(
                      "siteName",
                      event.target.value
                    )
                  }
                  placeholder="Mary Nails"
                  className="mt-3 min-h-[56px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[15px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
                />
              </label>
            </article>

            <article className="rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8eee9] text-[#b47e5d]">
                <Sparkles size={20} />
              </div>

              <label className="mt-6 block">
                <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                  Напис на головному екрані
                </span>

                <input
                  value={settings.heroLabel}
                  onChange={(event) =>
                    updateField(
                      "heroLabel",
                      event.target.value
                    )
                  }
                  placeholder="Манікюр • Покриття • Дизайн"
                  className="mt-3 min-h-[56px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[15px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
                />
              </label>
            </article>
          </section>
        )}
      </div>
    </main>
  );
}