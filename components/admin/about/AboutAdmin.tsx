"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Save,
  Upload,
} from "lucide-react";

type About = {
  name: string;
  title: string;
  description: string;
  experience: string;
  specialization: string;
  imageUrl: string;
  badge1: string;
  badge2: string;
  badge3: string;
  quote: string;
};

type AboutField = keyof About;

const AUTH_KEY = "mary-nails-admin-auth";

const INSTAGRAM_URL =
  "https://www.instagram.com/mary_.nails_studio";

const defaultAbout: About = {
  name: "",
  title: "",
  description: "",
  experience: "",
  specialization: "",
  imageUrl: "",
  badge1: "",
  badge2: "",
  badge3: "",
  quote: "",
};

export default function AboutAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);
  const [about, setAbout] =
    useState<About>(defaultAbout);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] =
    useState(false);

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

  const loadAbout = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/about", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Не вдалося завантажити дані."
        );
      }

      const loadedAbout = result.about || {};

      setAbout({
        name: String(loadedAbout.name || ""),
        title: String(loadedAbout.title || ""),
        description: String(
          loadedAbout.description || ""
        ),
        experience: String(
          loadedAbout.experience || ""
        ),
        specialization: String(
          loadedAbout.specialization || ""
        ),
        imageUrl: String(
          loadedAbout.imageUrl || ""
        ),
        badge1: String(
          loadedAbout.badge1 || ""
        ),
        badge2: String(
          loadedAbout.badge2 || ""
        ),
        badge3: String(
          loadedAbout.badge3 || ""
        ),
        quote: String(
          loadedAbout.quote || ""
        ),
      });
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Помилка завантаження.";

      setError(message);
      setAbout(defaultAbout);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadAbout();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [allowed, loadAbout]);

  function updateField(
    field: AboutField,
    value: string
  ) {
    setAbout((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function saveAboutData(
    data: About,
    successMessage: string
  ) {
    const response = await fetch("/api/about", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        about: data,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message ||
          "Не вдалося зберегти дані."
      );
    }

    setSuccess(successMessage);
  }

  async function saveAbout() {
    if (!about.name.trim()) {
      setError("Заповніть імʼя майстрині.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const preparedAbout: About = {
        name: about.name.trim(),
        title: about.title.trim(),
        description:
          about.description.trim(),
        experience:
          about.experience.trim(),
        specialization:
          about.specialization.trim(),
        imageUrl: about.imageUrl.trim(),
        badge1: about.badge1.trim(),
        badge2: about.badge2.trim(),
        badge3: about.badge3.trim(),
        quote: about.quote.trim(),
      };

      await saveAboutData(
        preparedAbout,
        "Дані успішно збережено."
      );

      setAbout(preparedAbout);
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Помилка збереження.";

      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(file: File) {
    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const preparedImage =
        await imageFileToBase64(file);

      const uploadResponse = await fetch(
        "/api/upload",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            preparedImage
          ),
        }
      );

      const uploadResult =
        await uploadResponse.json();

      if (
        !uploadResponse.ok ||
        !uploadResult.success ||
        !uploadResult.imageUrl
      ) {
        throw new Error(
          uploadResult.message ||
            "Не вдалося завантажити фото."
        );
      }

      const updatedAbout: About = {
        ...about,
        imageUrl: String(
          uploadResult.imageUrl
        ),
      };

      setAbout(updatedAbout);

      await saveAboutData(
        updatedAbout,
        "Фото завантажено та збережено."
      );
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Помилка завантаження фото.";

      setError(message);
    } finally {
      setUploading(false);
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

        <section className="mt-6 rounded-[34px] bg-white px-[30px] py-[30px] shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
          <p className="m-0 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
            MARY NAILS ADMIN
          </p>

          <h1 className="mb-0 mt-4 text-[clamp(44px,10vw,68px)] font-extrabold leading-[0.96] tracking-[-0.065em] text-[#352b27]">
            Про мене
          </h1>

          <p className="mb-0 mt-5 max-w-[700px] text-[16px] leading-[1.75] text-[#77716b]">
            Змінюйте фотографію, опис,
            спеціалізацію, досвід, переваги та
            цитату майстрині.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() =>
                void saveAbout()
              }
              disabled={
                saving ||
                loading ||
                uploading
              }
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
                void loadAbout()
              }
              disabled={
                saving ||
                loading ||
                uploading
              }
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-[#fcf8f5] px-5 text-sm font-extrabold text-[#352b27] disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Оновити
            </button>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-white px-5 text-sm font-extrabold text-[#352b27] no-underline shadow-[0_12px_30px_rgba(0,0,0,0.05)]"
            >
              <span className="text-[17px] font-black">@</span>
Instagram
            </a>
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
          <section className="mt-6 rounded-[34px] bg-white px-[30px] py-12 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <Loader2
              size={28}
              className="mx-auto animate-spin text-[#b47e5d]"
            />

            <p className="mb-0 mt-4 text-sm font-bold text-[#77716b]">
              Завантаження даних...
            </p>
          </section>
        ) : (
          <section className="mt-6 grid gap-6">
            <article className="overflow-hidden rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                Фотографія майстрині
              </p>

              <PhotoPreview
                imageUrl={about.imageUrl}
                name={about.name}
              />

              <div className="mt-5">
                <Field
                  label="URL фотографії"
                  value={about.imageUrl}
                  placeholder="https://..."
                  onChange={(value) =>
                    updateField(
                      "imageUrl",
                      value
                    )
                  }
                />
              </div>

              <label
                className={`mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#bd8060] px-5 text-sm font-extrabold text-white shadow-[0_16px_36px_rgba(174,115,84,0.26)] ${
                  uploading
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer"
                }`}
              >
                {uploading ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Upload size={18} />
                )}

                {uploading
                  ? "Завантаження..."
                  : "Обрати фото"}

                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  className="hidden"
                  onChange={(event) => {
                    const file =
                      event.target.files?.[0];

                    if (file) {
                      void uploadPhoto(file);
                    }

                    event.target.value = "";
                  }}
                />
              </label>
            </article>

            <article className="rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                Основна інформація
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field
                  label="Імʼя"
                  value={about.name}
                  placeholder="Марія"
                  onChange={(value) =>
                    updateField("name", value)
                  }
                />

                <Field
                  label="Заголовок"
                  value={about.title}
                  placeholder="Майстриня манікюру"
                  onChange={(value) =>
                    updateField("title", value)
                  }
                />
              </div>

              <div className="mt-5">
                <Field
                  label="Опис"
                  value={about.description}
                  placeholder="Розкажіть про себе, свій підхід до роботи та любов до манікюру"
                  textarea
                  onChange={(value) =>
                    updateField(
                      "description",
                      value
                    )
                  }
                />
              </div>
            </article>

            <article className="rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                Досвід і спеціалізація
              </p>

              <div className="mt-6 grid gap-5">
                <Field
                  label="Досвід"
                  value={about.experience}
                  placeholder="Наприклад: понад 3 роки досвіду"
                  onChange={(value) =>
                    updateField(
                      "experience",
                      value
                    )
                  }
                />

                <Field
                  label="Спеціалізація"
                  value={
                    about.specialization
                  }
                  placeholder="Манікюр, укріплення, покриття гель-лаком, дизайн нігтів"
                  textarea
                  onChange={(value) =>
                    updateField(
                      "specialization",
                      value
                    )
                  }
                />
              </div>
            </article>

            <article className="rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                Переваги
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-3">
                <Field
                  label="Перевага 1"
                  value={about.badge1}
                  placeholder="Стерильні інструменти"
                  onChange={(value) =>
                    updateField(
                      "badge1",
                      value
                    )
                  }
                />

                <Field
                  label="Перевага 2"
                  value={about.badge2}
                  placeholder="Якісні матеріали"
                  onChange={(value) =>
                    updateField(
                      "badge2",
                      value
                    )
                  }
                />

                <Field
                  label="Перевага 3"
                  value={about.badge3}
                  placeholder="Акуратна робота"
                  onChange={(value) =>
                    updateField(
                      "badge3",
                      value
                    )
                  }
                />
              </div>
            </article>

            <article className="rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]">
              <Field
                label="Цитата"
                value={about.quote}
                placeholder="Краса починається з деталей."
                textarea
                onChange={(value) =>
                  updateField("quote", value)
                }
              />
            </article>
          </section>
        )}
      </div>
    </main>
  );
}

function PhotoPreview({
  imageUrl,
  name,
}: {
  imageUrl: string;
  name: string;
}) {
  if (!imageUrl.trim()) {
    return (
      <div className="mt-5 flex min-h-[300px] items-center justify-center rounded-[28px] border border-dashed border-[#dec9be] bg-[#fcf8f5] px-5 text-center">
        <div>
          <ImageIcon
            size={30}
            className="mx-auto text-[#b47e5d]"
          />

          <p className="mb-0 mt-3 text-sm font-bold text-[#817169]">
            Тут зʼявиться фотографія
            майстрині
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 overflow-hidden rounded-[28px] bg-[#fcf8f5]">
      <img
        src={imageUrl}
        alt={name || "Майстриня MARY NAILS"}
        className="block h-[420px] w-full object-cover object-center sm:h-[560px]"
      />
    </div>
  );
}

function Field({
  label,
  value,
  placeholder,
  textarea = false,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  textarea?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
        {label}
      </span>

      {textarea ? (
        <textarea
          value={value}
          placeholder={placeholder}
          rows={5}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="mt-3 min-h-[130px] w-full resize-y rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 py-4 text-[15px] font-semibold leading-7 text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
        />
      ) : (
        <input
          value={value}
          placeholder={placeholder}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="mt-3 min-h-[56px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[15px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
        />
      )}
    </label>
  );
}

function readFileAsDataUrl(
  file: File
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () =>
      resolve(String(reader.result));

    reader.onerror = () =>
      reject(
        new Error("Не вдалося прочитати фото.")
      );

    reader.readAsDataURL(file);
  });
}

function loadImage(
  source: string
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();

    image.onload = () => resolve(image);

    image.onerror = () =>
      reject(
        new Error("Не вдалося обробити фото.")
      );

    image.src = source;
  });
}

async function imageFileToBase64(file: File) {
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);

  const maximumSize = 1600;

  const ratio = Math.min(
    maximumSize / image.width,
    maximumSize / image.height,
    1
  );

  const width = Math.round(
    image.width * ratio
  );

  const height = Math.round(
    image.height * ratio
  );

  const canvas =
    document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error(
      "Не вдалося обробити фото."
    );
  }

  context.drawImage(
    image,
    0,
    0,
    width,
    height
  );

  const compressedDataUrl =
    canvas.toDataURL("image/jpeg", 0.86);

  const base64 =
    compressedDataUrl.split(",")[1];

  if (!base64) {
    throw new Error(
      "Не вдалося підготувати фото."
    );
  }

  const cleanFileName = file.name
    .replace(/\.[^/.]+$/, "")
    .replace(
      /[^\wа-яА-ЯіІїЇєЄґҐ-]+/g,
      "-"
    );

  return {
    file: base64,
    fileName: `${
      cleanFileName || "mary-nails-about"
    }.jpg`,
    mimeType: "image/jpeg",
  };
}