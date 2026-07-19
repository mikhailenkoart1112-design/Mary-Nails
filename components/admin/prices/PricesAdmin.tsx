"use client";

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
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";

type PriceItem = {
  id: string;
  category: string;
  title: string;
  label: string;
  price: string;
  order: number;
  active: boolean;
};

type PriceField =
  | "category"
  | "title"
  | "label"
  | "price"
  | "order";

const AUTH_KEY = "mary-nails-admin-auth";

function createPriceId() {
  return `price-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

function createEmptyPrice(order: number): PriceItem {
  return {
    id: createPriceId(),
    category: "",
    title: "",
    label: "",
    price: "",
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

  if (
    normalized === "false" ||
    normalized === "0" ||
    normalized === "no"
  ) {
    return false;
  }

  return true;
}

export default function PricesAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [persistedIds, setPersistedIds] = useState<Set<string>>(
    () => new Set()
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  const loadPrices = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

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

      const rawPrices = Array.isArray(result.prices)
        ? result.prices
        : [];

      const preparedPrices: PriceItem[] = rawPrices
        .map(
          (
            item: Partial<PriceItem>,
            index: number
          ): PriceItem => ({
            id:
              String(item.id || "").trim() ||
              createPriceId(),
            category: String(item.category || ""),
            title: String(item.title || ""),
            label: String(item.label || ""),
            price: String(item.price || ""),
            order: Number(item.order) || index + 1,
            active: parseActive(item.active),
          })
        )
        .sort(
          (first: PriceItem, second: PriceItem) =>
            first.order - second.order
        );

      setPrices(preparedPrices);
      setPersistedIds(
        new Set(
          preparedPrices.map((price) => price.id)
        )
      );
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Помилка завантаження прайсу.";

      setError(message);
      setPrices([]);
      setPersistedIds(new Set());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadPrices();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [allowed, loadPrices]);

  const nextOrder = useMemo(() => {
    if (prices.length === 0) {
      return 1;
    }

    return (
      Math.max(
        ...prices.map((price) =>
          Number(price.order || 0)
        )
      ) + 1
    );
  }, [prices]);

  function updatePrice(
    index: number,
    field: PriceField,
    value: string | number
  ) {
    setPrices((current) =>
      current.map((price, priceIndex) => {
        if (priceIndex !== index) {
          return price;
        }

        return {
          ...price,
          [field]: value,
        };
      })
    );

    setError("");
    setSuccess("");
  }

  function togglePrice(index: number) {
    setPrices((current) =>
      current.map((price, priceIndex) =>
        priceIndex === index
          ? {
              ...price,
              active: !price.active,
            }
          : price
      )
    );

    setError("");
    setSuccess("");
  }

  function addPrice() {
    setPrices((current) => [
      ...current,
      createEmptyPrice(nextOrder),
    ]);

    setError("");
    setSuccess("");
  }

  async function savePrices() {
    const normalizedPrices = prices.map(
      (price, index) => ({
        ...price,
        category: price.category.trim(),
        title: price.title.trim(),
        label: price.label.trim(),
        price: price.price.trim(),
        order: Number(price.order) || index + 1,
      })
    );

    const invalidPrice = normalizedPrices.find(
      (price) => !price.title || !price.price
    );

    if (invalidPrice) {
      setError(
        "У кожній позиції заповніть назву та ціну."
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      for (const price of normalizedPrices) {
        const response = await fetch("/api/prices", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "savePrice",
            price,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              `Не вдалося зберегти: ${price.title}`
          );
        }
      }

      const sortedPrices = [...normalizedPrices].sort(
        (first, second) =>
          first.order - second.order
      );

      setPrices(sortedPrices);
      setPersistedIds(
        new Set(
          sortedPrices.map((price) => price.id)
        )
      );
      setSuccess("Прайс успішно збережено.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти прайс.";

      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function deletePrice(
    price: PriceItem,
    index: number
  ) {
    const confirmed = window.confirm(
      `Видалити позицію «${price.title || "Без назви"}»?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(price.id);
    setError("");
    setSuccess("");

    try {
      if (persistedIds.has(price.id)) {
        const response = await fetch("/api/prices", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "deletePrice",
            id: price.id,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Не вдалося видалити позицію."
          );
        }
      }

      setPrices((current) =>
        current.filter(
          (_, priceIndex) => priceIndex !== index
        )
      );

      setPersistedIds((current) => {
        const updated = new Set(current);
        updated.delete(price.id);
        return updated;
      });

      setSuccess("Позицію видалено.");
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Помилка видалення.";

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
            Прайс
          </h1>

          <p className="mb-0 mt-5 max-w-[700px] text-[16px] leading-[1.75] text-[#77716b]">
            Додавайте послуги, змінюйте ціни, категорії,
            порядок відображення та видимість на сайті.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => void savePrices()}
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
              onClick={() => void loadPrices()}
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-[#fcf8f5] px-5 text-sm font-extrabold text-[#352b27] disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Оновити
            </button>

            <button
              type="button"
              onClick={addPrice}
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-white px-5 text-sm font-extrabold text-[#352b27] shadow-[0_12px_30px_rgba(0,0,0,0.05)] disabled:opacity-50"
            >
              <Plus size={18} />
              Додати ціну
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
              Завантаження прайсу...
            </p>
          </section>
        ) : prices.length === 0 ? (
          <section className="mt-6 rounded-[34px] bg-white px-[30px] py-10 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <h2 className="m-0 text-[27px] font-bold tracking-[-0.05em] text-[#352b27]">
              Прайс поки порожній
            </h2>

            <p className="mb-0 mt-3 text-[15px] leading-7 text-[#77716b]">
              Додайте першу позицію для відображення на
              сайті.
            </p>

            <button
              type="button"
              onClick={addPrice}
              className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-none bg-[#bd8060] px-6 text-sm font-extrabold text-white"
            >
              <Plus size={18} />
              Додати ціну
            </button>
          </section>
        ) : (
          <section className="mt-6 grid gap-6">
            {prices.map((price, index) => (
              <article
                key={price.id}
                className="w-full rounded-[34px] bg-white px-[30px] py-[28px] shadow-[0_22px_60px_rgba(0,0,0,0.07)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                      Позиція {index + 1}
                    </p>

                    <h2 className="mb-0 mt-3 break-words text-[25px] font-bold leading-[1.2] tracking-[-0.045em] text-[#352b27]">
                      {price.title || "Нова позиція"}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void deletePrice(price, index)
                    }
                    disabled={deletingId === price.id}
                    aria-label="Видалити позицію"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-red-100 bg-red-50 text-red-500 disabled:opacity-50"
                  >
                    {deletingId === price.id ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Категорія"
                    value={price.category}
                    placeholder="Манікюр"
                    onChange={(value) =>
                      updatePrice(
                        index,
                        "category",
                        value
                      )
                    }
                  />

                  <Field
                    label="Назва"
                    value={price.title}
                    placeholder="Зняття + манікюр + покриття"
                    onChange={(value) =>
                      updatePrice(index, "title", value)
                    }
                  />

                  <Field
                    label="Позначка"
                    value={price.label}
                    placeholder="Необов’язково"
                    onChange={(value) =>
                      updatePrice(index, "label", value)
                    }
                  />

                  <Field
                    label="Ціна"
                    value={price.price}
                    placeholder="650 грн"
                    onChange={(value) =>
                      updatePrice(index, "price", value)
                    }
                  />

                  <Field
                    label="Порядок"
                    value={String(price.order)}
                    placeholder="1"
                    type="number"
                    onChange={(value) =>
                      updatePrice(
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
                      onClick={() => togglePrice(index)}
                      className={`mt-3 flex min-h-[56px] w-full items-center justify-between rounded-[20px] border px-5 text-sm font-extrabold transition ${
                        price.active
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-red-100 bg-red-50 text-red-500"
                      }`}
                    >
                      <span>
                        {price.active
                          ? "Показується на сайті"
                          : "Приховано"}
                      </span>

                      {price.active ? (
                        <Eye size={18} />
                      ) : (
                        <EyeOff size={18} />
                      )}
                    </button>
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