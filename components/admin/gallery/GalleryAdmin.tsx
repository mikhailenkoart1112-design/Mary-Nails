"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

type GalleryItem = {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  order: number;
  active: boolean;
};

type GalleryField = "title" | "imageUrl" | "order";

type RawGalleryItem = Partial<GalleryItem> & {
  active?: boolean | string;
};

const AUTH_KEY = "mary-nails-admin-auth";

function createGalleryId() {
  return `gallery-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

function createEmptyGalleryItem(order: number): GalleryItem {
  return {
    id: createGalleryId(),
    title: "",
    category: "work",
    imageUrl: "",
    order,
    active: true,
  };
}

function parseActive(value: unknown) {
  if (typeof value === "boolean") {
    return value;
  }

  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  return !(
    normalized === "false" ||
    normalized === "0" ||
    normalized === "no"
  );
}

export default function GalleryAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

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

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/gallery", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Не вдалося завантажити галерею."
        );
      }

      const rawGallery: RawGalleryItem[] = Array.isArray(
        result.gallery
      )
        ? result.gallery
        : [];

      const preparedGallery: GalleryItem[] = rawGallery
        .map((item, index) => ({
          id:
            String(item.id || "").trim() ||
            createGalleryId(),
          title: String(item.title || ""),
          category: "work",
          imageUrl: String(item.imageUrl || ""),
          order: Number(item.order) || index + 1,
          active: parseActive(item.active),
        }))
        .sort(
          (first, second) =>
            first.order - second.order
        );

      setGallery(preparedGallery);
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Помилка завантаження галереї.";

      setError(message);
      setGallery([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadGallery();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [allowed, loadGallery]);

  const nextOrder = useMemo(() => {
    if (gallery.length === 0) {
      return 1;
    }

    return (
      Math.max(
        ...gallery.map((item) =>
          Number(item.order || 0)
        )
      ) + 1
    );
  }, [gallery]);

  function updateGalleryItem(
    index: number,
    field: GalleryField,
    value: string | number
  ) {
    setGallery((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );

    setError("");
    setSuccess("");
  }

  function toggleGalleryItem(index: number) {
    setGallery((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              active: !item.active,
            }
          : item
      )
    );

    setError("");
    setSuccess("");
  }

  function addGalleryItem() {
    setGallery((current) => [
      ...current,
      createEmptyGalleryItem(nextOrder),
    ]);

    setError("");
    setSuccess("");
  }

  async function saveGalleryItems(
    items: GalleryItem[],
    successMessage: string
  ) {
    const response = await fetch("/api/gallery", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        gallery: items,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message ||
          "Не вдалося зберегти галерею."
      );
    }

    setSuccess(successMessage);
  }

  async function saveGallery() {
    const normalizedGallery = gallery.map(
      (item, index) => ({
        ...item,
        title: item.title.trim(),
        category: "work",
        imageUrl: item.imageUrl.trim(),
        order: Number(item.order) || index + 1,
      })
    );

    const itemWithoutImage = normalizedGallery.find(
      (item) => !item.imageUrl
    );

    if (itemWithoutImage) {
      setError(
        "Додайте фото в кожну створену позицію."
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const sortedGallery = [
        ...normalizedGallery,
      ].sort(
        (first, second) =>
          first.order - second.order
      );

      await saveGalleryItems(
        sortedGallery,
        "Галерею успішно збережено."
      );

      setGallery(sortedGallery);
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Помилка збереження галереї.";

      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(
    index: number,
    item: GalleryItem,
    file: File
  ) {
    setUploadingId(item.id);
    setError("");
    setSuccess("");

    try {
      const compressedImage =
        await imageFileToBase64(file);

      const uploadResponse = await fetch(
        "/api/upload",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(compressedImage),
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

      const updatedGallery = gallery.map(
        (galleryItem, galleryIndex) =>
          galleryIndex === index
            ? {
                ...galleryItem,
                imageUrl: String(
                  uploadResult.imageUrl
                ),
              }
            : galleryItem
      );

      setGallery(updatedGallery);

      await saveGalleryItems(
        updatedGallery,
        "Фото завантажено та збережено."
      );
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Помилка завантаження фото.";

      setError(message);
    } finally {
      setUploadingId("");
    }
  }

  async function deleteGalleryItem(
    item: GalleryItem,
    index: number
  ) {
    const confirmed = window.confirm(
      `Видалити фото «${
        item.title || "Без назви"
      }»?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(item.id);
    setError("");
    setSuccess("");

    try {
      const updatedGallery = gallery.filter(
        (_, itemIndex) => itemIndex !== index
      );

      await saveGalleryItems(
        updatedGallery,
        "Фото видалено."
      );

      setGallery(updatedGallery);
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Помилка видалення фото.";

      setError(message);
    } finally {
      setDeletingId("");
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
            Галерея
          </h1>

          <p className="mb-0 mt-5 max-w-[700px] text-[16px] leading-[1.75] text-[#77716b]">
            Додавайте фотографії робіт, змінюйте
            назви, порядок відображення та
            видимість на сайті.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => void saveGallery()}
              disabled={
                saving ||
                loading ||
                Boolean(uploadingId) ||
                Boolean(deletingId)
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
              onClick={() => void loadGallery()}
              disabled={
                saving ||
                loading ||
                Boolean(uploadingId) ||
                Boolean(deletingId)
              }
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-[#fcf8f5] px-5 text-sm font-extrabold text-[#352b27] disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Оновити
            </button>

            <button
              type="button"
              onClick={addGalleryItem}
              disabled={
                saving ||
                loading ||
                Boolean(uploadingId) ||
                Boolean(deletingId)
              }
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-white px-5 text-sm font-extrabold text-[#352b27] shadow-[0_12px_30px_rgba(0,0,0,0.05)] disabled:opacity-50"
            >
              <Plus size={18} />
              Додати фото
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
          <section className="mt-6 rounded-[34px] bg-white px-[30px] py-12 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <Loader2
              size={28}
              className="mx-auto animate-spin text-[#b47e5d]"
            />

            <p className="mb-0 mt-4 text-sm font-bold text-[#77716b]">
              Завантаження галереї...
            </p>
          </section>
        ) : gallery.length === 0 ? (
          <section className="mt-6 rounded-[34px] bg-white px-[30px] py-10 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <ImageIcon
              size={30}
              className="mx-auto text-[#b47e5d]"
            />

            <h2 className="mb-0 mt-5 text-[27px] font-bold tracking-[-0.05em] text-[#352b27]">
              Галерея поки порожня
            </h2>

            <p className="mb-0 mt-3 text-[15px] leading-7 text-[#77716b]">
              Додайте першу фотографію роботи.
            </p>

            <button
              type="button"
              onClick={addGalleryItem}
              className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-none bg-[#bd8060] px-6 text-sm font-extrabold text-white"
            >
              <Plus size={18} />
              Додати фото
            </button>
          </section>
        ) : (
          <section className="mt-6 grid gap-6">
            {gallery.map((item, index) => (
              <article
                key={item.id}
                className="w-full overflow-hidden rounded-[34px] bg-white shadow-[0_22px_60px_rgba(0,0,0,0.07)]"
              >
                <div className="p-[26px] sm:p-[30px]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                        Фото {index + 1}
                      </p>

                      <h2 className="mb-0 mt-3 break-words text-[25px] font-bold leading-[1.2] tracking-[-0.045em] text-[#352b27]">
                        {item.title ||
                          "Нова фотографія"}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void deleteGalleryItem(
                          item,
                          index
                        )
                      }
                      disabled={
                        deletingId === item.id
                      }
                      aria-label="Видалити фото"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-red-100 bg-red-50 text-red-500 disabled:opacity-50"
                    >
                      {deletingId === item.id ? (
                        <Loader2
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>

                  <GalleryPreview item={item} />

                  <div className="mt-6 grid gap-5">
                    <Field
                      label="Назва"
                      value={item.title}
                      placeholder="Нюдовий манікюр"
                      onChange={(value) =>
                        updateGalleryItem(
                          index,
                          "title",
                          value
                        )
                      }
                    />

                    <ImageField
                      value={item.imageUrl}
                      uploading={
                        uploadingId === item.id
                      }
                      onChange={(value) =>
                        updateGalleryItem(
                          index,
                          "imageUrl",
                          value
                        )
                      }
                      onUpload={(file) =>
                        void uploadImage(
                          index,
                          item,
                          file
                        )
                      }
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label="Порядок"
                        value={String(item.order)}
                        placeholder="1"
                        type="number"
                        onChange={(value) =>
                          updateGalleryItem(
                            index,
                            "order",
                            Number(value) || 0
                          )
                        }
                      />

                      <div>
                        <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                          Видимість
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            toggleGalleryItem(index)
                          }
                          className={`mt-3 flex min-h-[56px] w-full items-center justify-between rounded-[20px] border px-5 text-sm font-extrabold transition ${
                            item.active
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-red-100 bg-red-50 text-red-500"
                          }`}
                        >
                          <span>
                            {item.active
                              ? "Показується на сайті"
                              : "Приховано"}
                          </span>

                          {item.active ? (
                            <Eye size={18} />
                          ) : (
                            <EyeOff size={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

function GalleryPreview({
  item,
}: {
  item: GalleryItem;
}) {
  if (!item.imageUrl.trim()) {
    return (
      <div className="mt-6 flex min-h-[180px] items-center justify-center rounded-[26px] border border-dashed border-[#dec9be] bg-[#fcf8f5] px-5 text-center">
        <div>
          <ImageIcon
            size={28}
            className="mx-auto text-[#b47e5d]"
          />

          <p className="mb-0 mt-3 text-sm font-bold text-[#817169]">
            Тут зʼявиться превʼю фотографії
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 overflow-hidden rounded-[26px] bg-[#fcf8f5]">
      <img
        src={item.imageUrl}
        alt={item.title || "Фото роботи"}
        className="block h-[320px] w-full object-cover sm:h-[440px]"
      />
    </div>
  );
}

function Field({
  label,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: "text" | "number";
  onChange: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
        {label}
      </span>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="mt-3 min-h-[56px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[15px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
      />
    </label>
  );
}

function ImageField({
  value,
  uploading,
  onChange,
  onUpload,
}: {
  value: string;
  uploading: boolean;
  onChange: (value: string) => void;
  onUpload: (file: File) => void;
}) {
  return (
    <div>
      <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
        Фотографія
      </p>

      <input
        value={value}
        placeholder="URL фотографії"
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="mt-3 min-h-[56px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[15px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
      />

      <label
        className={`mt-3 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#bd8060] px-5 text-sm font-extrabold text-white shadow-[0_16px_36px_rgba(174,115,84,0.26)] ${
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
              onUpload(file);
            }

            event.target.value = "";
          }}
        />
      </label>
    </div>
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
    .replace(/[^\wа-яА-ЯіІїЇєЄґҐ-]+/g, "-");

  return {
    file: base64,
    fileName: `${cleanFileName || "mary-nails"}.jpg`,
    mimeType: "image/jpeg",
  };
}