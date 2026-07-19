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

type Service = {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  benefits: string;
  priceFrom: string;
  order: number;
  active: boolean;
};

type ServiceField =
  | "title"
  | "shortDescription"
  | "fullDescription"
  | "benefits"
  | "priceFrom"
  | "order";

type RawService = Partial<Service> & {
  benefits?: string[] | string;
  active?: boolean | string;
};

const AUTH_KEY = "mary-nails-admin-auth";

function createServiceId() {
  return `service-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

function createEmptyService(order: number): Service {
  return {
    id: createServiceId(),
    title: "",
    shortDescription: "",
    fullDescription: "",
    benefits: "",
    priceFrom: "",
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

function normalizeBenefits(value: string[] | string | undefined) {
  if (Array.isArray(value)) {
    return value.join(" | ");
  }

  return String(value || "").replaceAll(";", " | ");
}

export default function ServicesAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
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

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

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

      const rawServices: RawService[] = Array.isArray(
        result.services
      )
        ? result.services
        : [];

      const preparedServices: Service[] = rawServices
        .map((item, index) => ({
          id:
            String(item.id || "").trim() ||
            createServiceId(),
          title: String(item.title || ""),
          shortDescription: String(
            item.shortDescription || ""
          ),
          fullDescription: String(
            item.fullDescription || ""
          ),
          benefits: normalizeBenefits(item.benefits),
          priceFrom: String(item.priceFrom || ""),
          order: Number(item.order) || index + 1,
          active: parseActive(item.active),
        }))
        .sort(
          (first, second) =>
            first.order - second.order
        );

      setServices(preparedServices);

      setPersistedIds(
        new Set(
          preparedServices.map(
            (service) => service.id
          )
        )
      );
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Помилка завантаження послуг.";

      setError(message);
      setServices([]);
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
      void loadServices();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [allowed, loadServices]);

  const nextOrder = useMemo(() => {
    if (services.length === 0) {
      return 1;
    }

    return (
      Math.max(
        ...services.map((service) =>
          Number(service.order || 0)
        )
      ) + 1
    );
  }, [services]);

  function updateService(
    index: number,
    field: ServiceField,
    value: string | number
  ) {
    setServices((current) =>
      current.map((service, serviceIndex) => {
        if (serviceIndex !== index) {
          return service;
        }

        return {
          ...service,
          [field]: value,
        };
      })
    );

    setError("");
    setSuccess("");
  }

  function toggleService(index: number) {
    setServices((current) =>
      current.map((service, serviceIndex) =>
        serviceIndex === index
          ? {
              ...service,
              active: !service.active,
            }
          : service
      )
    );

    setError("");
    setSuccess("");
  }

  function addService() {
    setServices((current) => [
      ...current,
      createEmptyService(nextOrder),
    ]);

    setError("");
    setSuccess("");
  }

  async function saveServices() {
    const normalizedServices = services.map(
      (service, index) => ({
        ...service,
        title: service.title.trim(),
        shortDescription:
          service.shortDescription.trim(),
        fullDescription:
          service.fullDescription.trim(),
        benefits: service.benefits
          .split(/[;|\n]/)
          .map((item) => item.trim())
          .filter(Boolean)
          .join("|"),
        priceFrom: service.priceFrom.trim(),
        order:
          Number(service.order) || index + 1,
      })
    );

    const invalidService =
      normalizedServices.find(
        (service) => !service.title
      );

    if (invalidService) {
      setError(
        "У кожній послузі заповніть назву."
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      for (const service of normalizedServices) {
        const response = await fetch(
          "/api/services",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              action: "saveService",
              service,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              `Не вдалося зберегти: ${service.title}`
          );
        }
      }

      const sortedServices = [
        ...normalizedServices,
      ].sort(
        (first, second) =>
          first.order - second.order
      );

      setServices(
        sortedServices.map((service) => ({
          ...service,
          benefits: service.benefits.replaceAll(
            "|",
            " | "
          ),
        }))
      );

      setPersistedIds(
        new Set(
          sortedServices.map(
            (service) => service.id
          )
        )
      );

      setSuccess("Послуги успішно збережено.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Не вдалося зберегти послуги.";

      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteService(
    service: Service,
    index: number
  ) {
    const confirmed = window.confirm(
      `Видалити послугу «${
        service.title || "Без назви"
      }»?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(service.id);
    setError("");
    setSuccess("");

    try {
      if (persistedIds.has(service.id)) {
        const response = await fetch(
          "/api/services",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              action: "deleteService",
              id: service.id,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Не вдалося видалити послугу."
          );
        }
      }

      setServices((current) =>
        current.filter(
          (_, serviceIndex) =>
            serviceIndex !== index
        )
      );

      setPersistedIds((current) => {
        const updated = new Set(current);
        updated.delete(service.id);
        return updated;
      });

      setSuccess("Послугу видалено.");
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
            Послуги
          </h1>

          <p className="mb-0 mt-5 max-w-[700px] text-[16px] leading-[1.75] text-[#77716b]">
            Додавайте послуги, змінюйте описи,
            переваги, порядок відображення та
            видимість на сайті.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => void saveServices()}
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
              onClick={() => void loadServices()}
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-[#fcf8f5] px-5 text-sm font-extrabold text-[#352b27] disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Оновити
            </button>

            <button
              type="button"
              onClick={addService}
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-white px-5 text-sm font-extrabold text-[#352b27] shadow-[0_12px_30px_rgba(0,0,0,0.05)] disabled:opacity-50"
            >
              <Plus size={18} />
              Додати послугу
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
              Завантаження послуг...
            </p>
          </section>
        ) : services.length === 0 ? (
          <section className="mt-6 rounded-[34px] bg-white px-[30px] py-10 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <h2 className="m-0 text-[27px] font-bold tracking-[-0.05em] text-[#352b27]">
              Послуг поки немає
            </h2>

            <p className="mb-0 mt-3 text-[15px] leading-7 text-[#77716b]">
              Додайте першу послугу для
              відображення на сайті.
            </p>

            <button
              type="button"
              onClick={addService}
              className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-none bg-[#bd8060] px-6 text-sm font-extrabold text-white"
            >
              <Plus size={18} />
              Додати послугу
            </button>
          </section>
        ) : (
          <section className="mt-6 grid gap-6">
            {services.map((service, index) => (
              <article
                key={service.id}
                className="w-full rounded-[34px] bg-white px-[30px] py-[28px] shadow-[0_22px_60px_rgba(0,0,0,0.07)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                      Послуга {index + 1}
                    </p>

                    <h2 className="mb-0 mt-3 break-words text-[25px] font-bold leading-[1.2] tracking-[-0.045em] text-[#352b27]">
                      {service.title ||
                        "Нова послуга"}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void deleteService(
                        service,
                        index
                      )
                    }
                    disabled={
                      deletingId === service.id
                    }
                    aria-label="Видалити послугу"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-red-100 bg-red-50 text-red-500 disabled:opacity-50"
                  >
                    {deletingId === service.id ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>

                <div className="mt-6 grid gap-5">
                  <Field
                    label="Назва"
                    value={service.title}
                    placeholder="Манікюр з покриттям"
                    onChange={(value) =>
                      updateService(
                        index,
                        "title",
                        value
                      )
                    }
                  />

                  <Field
                    label="Короткий опис"
                    value={
                      service.shortDescription
                    }
                    placeholder="Короткий опис для картки послуги"
                    textarea
                    onChange={(value) =>
                      updateService(
                        index,
                        "shortDescription",
                        value
                      )
                    }
                  />

                  <Field
                    label="Повний опис"
                    value={
                      service.fullDescription
                    }
                    placeholder="Детальна інформація про процедуру"
                    textarea
                    onChange={(value) =>
                      updateService(
                        index,
                        "fullDescription",
                        value
                      )
                    }
                  />

                  <Field
                    label="Переваги"
                    value={service.benefits}
                    placeholder="Акуратне покриття | Стійкий результат | Догляд"
                    textarea
                    onChange={(value) =>
                      updateService(
                        index,
                        "benefits",
                        value
                      )
                    }
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Ціна від"
                      value={service.priceFrom}
                      placeholder="Необов’язково"
                      onChange={(value) =>
                        updateService(
                          index,
                          "priceFrom",
                          value
                        )
                      }
                    />

                    <Field
                      label="Порядок"
                      value={String(service.order)}
                      placeholder="1"
                      type="number"
                      onChange={(value) =>
                        updateService(
                          index,
                          "order",
                          Number(value) || 0
                        )
                      }
                    />
                  </div>

                  <div>
                    <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                      Видимість
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        toggleService(index)
                      }
                      className={`mt-3 flex min-h-[56px] w-full items-center justify-between rounded-[20px] border px-5 text-sm font-extrabold transition ${
                        service.active
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-red-100 bg-red-50 text-red-500"
                      }`}
                    >
                      <span>
                        {service.active
                          ? "Показується на сайті"
                          : "Приховано"}
                      </span>

                      {service.active ? (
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
  textarea = false,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  textarea?: boolean;
  type?: "text" | "number";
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
          rows={4}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="mt-3 min-h-[112px] w-full resize-y rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 py-4 text-[15px] font-semibold leading-7 text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
        />
      ) : (
        <input
          type={type}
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