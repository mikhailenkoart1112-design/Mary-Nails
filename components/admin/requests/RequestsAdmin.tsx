"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";

type BookingRequest = {
  id: string;
  name: string;
  contact: string;
  service?: string;
  services?: string[];
  totalPrice?: number;
  date: string;
  time: string;
  comment: string;
  createdAt: string;
  status: "new" | "accepted" | "rejected" | string;
};

type FilterType =
  | "new"
  | "accepted"
  | "completed"
  | "rejected"
  | "all";

const AUTH_KEY = "mary-nails-admin-auth";

function formatDate(value?: string) {
  if (!value) return "—";

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-");
    return `${day}.${month}.${year}`;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("uk-UA", {
    timeZone: "Europe/Kyiv",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatTime(value?: string) {
  if (!value) return "—";

  if (/^\d{2}:\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleTimeString("uk-UA", {
    timeZone: "Europe/Kyiv",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCreatedAt(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("uk-UA", {
    timeZone: "Europe/Kyiv",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDateTimeValue(dateValue?: string, timeValue?: string) {
  if (!dateValue || !timeValue) {
    return null;
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dateValue) ||
    !/^\d{2}:\d{2}$/.test(timeValue)
  ) {
    return null;
  }

  const date = new Date(`${dateValue}T${timeValue}:00`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function isCompletedRequest(request: BookingRequest) {
  if (request.status !== "accepted") {
    return false;
  }

  const requestDateTime = getDateTimeValue(
    request.date,
    request.time
  );

  if (!requestDateTime) {
    return false;
  }

  return requestDateTime.getTime() < Date.now();
}

function getServicesList(request: BookingRequest) {
  if (Array.isArray(request.services) && request.services.length > 0) {
    return request.services
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  if (!request.service) {
    return [];
  }

  return request.service
    .replace(/\.\s*Разом:.*/i, "")
    .split(/[;|]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getTotalFromServiceText(service?: string) {
  if (!service) {
    return "";
  }

  const match = service.match(/Разом:\s*([^.;]+)/i);

  return match?.[1]?.trim() || "";
}

function getStatusLabel(request: BookingRequest) {
  if (isCompletedRequest(request)) {
    return "Виконана";
  }

  if (request.status === "accepted") {
    return "Прийнята";
  }

  if (request.status === "rejected") {
    return "Відхилена";
  }

  return "Нова";
}

function getStatusBadgeClass(request: BookingRequest) {
  if (isCompletedRequest(request)) {
    return "bg-[#f8eee9] text-[#6f574c]";
  }

  if (request.status === "accepted") {
    return "bg-green-50 text-green-600";
  }

  if (request.status === "rejected") {
    return "bg-red-50 text-red-500";
  }

  return "bg-[#f8eee9] text-[#b47e5d]";
}

export default function RequestsAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [filter, setFilter] = useState<FilterType>("new");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const auth = localStorage.getItem(AUTH_KEY);

    if (auth !== "true") {
      router.replace("/admin/login");
      return;
    }

    const timer = window.setTimeout(() => {
      setAllowed(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/booking", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError("Не вдалося завантажити заявки.");
        return;
      }

      setRequests(result.requests || []);
    } catch {
      setError("Помилка завантаження заявок.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed) {
      return;
    }

    const timer = window.setTimeout(() => {
      loadRequests();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [allowed, loadRequests]);

  const uniqueRequests = useMemo(() => {
    const seen = new Set<string>();

    return requests.filter((request) => {
      const key =
        request.id ||
        `${request.name}-${request.contact}-${request.createdAt}`;

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
  }, [requests]);

  const counts = useMemo(() => {
    return {
      all: uniqueRequests.length,

      new: uniqueRequests.filter(
        (request) => request.status === "new"
      ).length,

      accepted: uniqueRequests.filter(
        (request) =>
          request.status === "accepted" &&
          !isCompletedRequest(request)
      ).length,

      completed: uniqueRequests.filter((request) =>
        isCompletedRequest(request)
      ).length,

      rejected: uniqueRequests.filter(
        (request) => request.status === "rejected"
      ).length,
    };
  }, [uniqueRequests]);

  const filteredRequests = useMemo(() => {
    const sorted = [...uniqueRequests].sort((a, b) => {
      const firstDate = new Date(a.createdAt).getTime();
      const secondDate = new Date(b.createdAt).getTime();

      if (
        Number.isNaN(firstDate) ||
        Number.isNaN(secondDate)
      ) {
        return 0;
      }

      return secondDate - firstDate;
    });

    if (filter === "all") {
      return sorted;
    }

    if (filter === "completed") {
      return sorted.filter((request) =>
        isCompletedRequest(request)
      );
    }

    if (filter === "accepted") {
      return sorted.filter(
        (request) =>
          request.status === "accepted" &&
          !isCompletedRequest(request)
      );
    }

    return sorted.filter(
      (request) => request.status === filter
    );
  }, [filter, uniqueRequests]);

  async function updateStatus(
    id: string,
    status: "accepted" | "rejected"
  ) {
    const previousRequests = requests;

    setRequests((current) =>
      current.map((request) =>
        request.id === id
          ? {
              ...request,
              status,
            }
          : request
      )
    );

    setError("");

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "updateStatus",
          id,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setRequests(previousRequests);
        setError("Не вдалося змінити статус заявки.");
      }
    } catch {
      setRequests(previousRequests);
      setError("Помилка зміни статусу заявки.");
    }
  }

  async function deleteRequest(id: string) {
    const confirmed = window.confirm(
      "Видалити цю заявку?"
    );

    if (!confirmed) {
      return;
    }

    const previousRequests = requests;

    setRequests((current) =>
      current.filter((request) => request.id !== id)
    );

    setError("");

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "delete",
          id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setRequests(previousRequests);
        setError("Не вдалося видалити заявку.");
      }
    } catch {
      setRequests(previousRequests);
      setError("Помилка видалення заявки.");
    }
  }

  async function clearAll() {
    const confirmed = window.confirm(
      "Точно видалити всі заявки?"
    );

    if (!confirmed) {
      return;
    }

    const previousRequests = requests;

    setRequests([]);
    setError("");

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "clear",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setRequests(previousRequests);
        setError("Не вдалося очистити заявки.");
      }
    } catch {
      setRequests(previousRequests);
      setError("Помилка очищення заявок.");
    }
  }

  if (!allowed) {
    return null;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fcf8f5] px-3 py-5 sm:px-6 sm:py-10">
      <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-[#eedbd1]/70 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 top-[650px] h-[460px] w-[460px] rounded-full bg-[#e6c9bb]/45 blur-[130px]" />

      <div className="relative z-10 mx-auto w-full max-w-[980px]">
        <section className="rounded-[34px] border border-[#c99b7a]/15 bg-white/90 p-6 shadow-[0_22px_60px_rgba(83,55,42,0.08)] backdrop-blur-xl sm:p-8">
          <Link
            href="/admin"
            className="inline-flex items-center text-sm font-extrabold text-[#b47e5d] no-underline"
          >
            <ArrowLeft className="mr-2" size={18} />
            Назад в адмінку
          </Link>

          <div className="mt-7">
            <p className="m-0 text-[11px] font-black uppercase tracking-[0.3em] text-[#b47e5d]">
              MARY NAILS ADMIN
            </p>

            <h1 className="mb-0 mt-4 text-[48px] font-extrabold leading-[0.96] tracking-[-0.07em] text-[#352b27] sm:text-[72px]">
              Заявки
            </h1>

            <p className="mb-0 mt-5 max-w-2xl text-[15px] font-medium leading-7 text-[#817169] sm:text-[17px]">
              Нові, прийняті, виконані та відхилені записи
              клієнтів. Прийнятий запис блокує вибрану дату й
              час.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={loadRequests}
              className="inline-flex min-h-[52px] items-center justify-center rounded-full border-none bg-[#f8eee9] px-6 py-4 text-sm font-black text-[#352b27] transition hover:bg-[#f0dfd7]"
            >
              <RefreshCw className="mr-2" size={17} />
              Оновити
            </button>

            {requests.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border-none bg-red-50 px-6 py-4 text-sm font-black text-red-500 transition hover:bg-red-100"
              >
                <Trash2 className="mr-2" size={17} />
                Очистити всі
              </button>
            )}
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <TabButton
              label="Нові"
              count={counts.new}
              active={filter === "new"}
              onClick={() => setFilter("new")}
            />

            <TabButton
              label="Прийняті"
              count={counts.accepted}
              active={filter === "accepted"}
              onClick={() => setFilter("accepted")}
            />

            <TabButton
              label="Виконані"
              count={counts.completed}
              active={filter === "completed"}
              onClick={() => setFilter("completed")}
            />

            <TabButton
              label="Відхилені"
              count={counts.rejected}
              active={filter === "rejected"}
              onClick={() => setFilter("rejected")}
            />

            <TabButton
              label="Усі"
              count={counts.all}
              active={filter === "all"}
              onClick={() => setFilter("all")}
            />
          </div>

          {error && (
            <div className="mt-6 rounded-[22px] bg-red-50 px-5 py-4">
              <p className="m-0 text-sm font-bold text-red-500">
                {error}
              </p>
            </div>
          )}
        </section>

        <section className="mt-6">
          {loading ? (
            <StateCard
              label="Завантаження"
              title="Отримуємо заявки..."
              text="Дані завантажуються з Google Sheets."
            />
          ) : filteredRequests.length === 0 ? (
            <StateCard
              label="Поки пусто"
              title={
                filter === "new"
                  ? "Нових заявок немає"
                  : filter === "accepted"
                    ? "Прийнятих заявок немає"
                    : filter === "completed"
                      ? "Виконаних заявок немає"
                      : filter === "rejected"
                        ? "Відхилених заявок немає"
                        : "Заявок ще немає"
              }
              text="Коли клієнт залишить заявку, вона зʼявиться тут."
            />
          ) : (
            <div className="grid gap-6">
              {filteredRequests.map((request) => {
                const services = getServicesList(request);

                const totalFromText =
                  getTotalFromServiceText(request.service);

                const total =
                  typeof request.totalPrice === "number" &&
                  request.totalPrice > 0
                    ? `${request.totalPrice.toLocaleString(
                        "uk-UA"
                      )} грн`
                    : totalFromText || "Уточнюється";

                const completed =
                  isCompletedRequest(request);

                return (
                  <article
                    key={request.id}
                    className="rounded-[34px] border border-[#c99b7a]/12 bg-white/95 p-6 shadow-[0_22px_60px_rgba(83,55,42,0.07)] sm:p-8"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex rounded-full px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] ${getStatusBadgeClass(
                            request
                          )}`}
                        >
                          {getStatusLabel(request)}
                        </span>

                        <h2 className="mb-0 mt-4 break-words text-[38px] font-bold leading-none tracking-[-0.065em] text-[#352b27] sm:text-[50px]">
                          {request.name || "Без імені"}
                        </h2>

                        <p className="mb-0 mt-3 text-sm font-semibold text-[#817169]">
                          Створено:{" "}
                          {formatCreatedAt(request.createdAt)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          deleteRequest(request.id)
                        }
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-none bg-red-50 text-red-500 transition hover:bg-red-100"
                        aria-label="Видалити заявку"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      <InfoCard
                        title="Контакт"
                        value={request.contact}
                      />

                      <InfoCard
                        title="Загальна сума"
                        value={total}
                        accent
                      />

                      <InfoCard
                        title="Дата"
                        value={formatDate(request.date)}
                        icon={<CalendarDays size={17} />}
                      />

                      <InfoCard
                        title="Час"
                        value={formatTime(request.time)}
                        icon={<Clock3 size={17} />}
                      />
                    </div>

                    <div className="mt-7 rounded-[30px] bg-[#fcf8f5] p-5">
                      <p className="m-0 text-[11px] font-black uppercase tracking-[0.24em] text-[#b47e5d]">
                        Послуги
                      </p>

                      <div className="mt-4 grid gap-2">
                        {services.length > 0 ? (
                          services.map((service, index) => (
                            <div
                              key={`${service}-${index}`}
                              className="rounded-[22px] bg-white px-4 py-4 text-sm font-bold leading-6 text-[#352b27] shadow-[0_10px_25px_rgba(0,0,0,0.03)] sm:text-base"
                            >
                              {service}
                            </div>
                          ))
                        ) : (
                          <div className="rounded-[22px] bg-white px-4 py-4 text-sm font-bold text-[#352b27]">
                            Послугу не вказано
                          </div>
                        )}
                      </div>
                    </div>

                    {request.comment && (
                      <div className="mt-7 rounded-[30px] bg-[#fcf8f5] p-5">
                        <p className="m-0 text-[11px] font-black uppercase tracking-[0.24em] text-[#b47e5d]">
                          Коментар
                        </p>

                        <p className="mb-0 mt-3 break-words text-sm leading-7 text-[#817169] sm:text-base">
                          {request.comment}
                        </p>
                      </div>
                    )}

                    {completed ? (
                      <div className="mt-7 rounded-[28px] bg-[#f8eee9] p-5 text-center">
                        <p className="m-0 text-[11px] font-black uppercase tracking-[0.22em] text-[#b47e5d]">
                          Запис виконано
                        </p>

                        <p className="mb-0 mt-2 text-sm font-semibold leading-6 text-[#817169]">
                          Дата й час прийнятого запису вже
                          минули.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-7 grid gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateStatus(
                              request.id,
                              "accepted"
                            )
                          }
                          disabled={
                            request.status === "accepted"
                          }
                          className="inline-flex min-h-[52px] items-center justify-center rounded-full border-none bg-[#bd8060] px-6 py-4 text-sm font-black text-white shadow-[0_18px_40px_rgba(174,115,84,0.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Check className="mr-2" size={17} />
                          Прийняти
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateStatus(
                              request.id,
                              "rejected"
                            )
                          }
                          disabled={
                            request.status === "rejected"
                          }
                          className="inline-flex min-h-[52px] items-center justify-center rounded-full border-none bg-[#f8eee9] px-6 py-4 text-sm font-black text-[#352b27] transition hover:bg-[#f0dfd7] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <X className="mr-2" size={17} />
                          Відхилити
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function TabButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[58px] w-full items-center justify-between rounded-full border-none px-5 py-3 text-left transition ${
        active
          ? "bg-[#352b27] text-white shadow-[0_18px_40px_rgba(0,0,0,0.12)]"
          : "bg-[#fcf8f5] text-[#352b27] hover:bg-[#f8eee9]"
      }`}
    >
      <span className="text-base font-bold tracking-[-0.03em]">
        {label}
      </span>

      <span
        className={`ml-4 flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-black ${
          active
            ? "bg-white/15 text-white"
            : "bg-white text-[#b47e5d]"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function StateCard({
  label,
  title,
  text,
}: {
  label: string;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[34px] bg-white p-8 text-center shadow-[0_22px_60px_rgba(83,55,42,0.07)]">
      <p className="m-0 text-[11px] font-black uppercase tracking-[0.28em] text-[#b47e5d]">
        {label}
      </p>

      <h2 className="mb-0 mt-4 text-[36px] font-bold tracking-[-0.065em] text-[#352b27] sm:text-[48px]">
        {title}
      </h2>

      <p className="mx-auto mb-0 mt-4 max-w-xl text-base leading-8 text-[#817169]">
        {text}
      </p>
    </div>
  );
}

function InfoCard({
  title,
  value,
  icon,
  accent = false,
}: {
  title: string;
  value?: string;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="rounded-[28px] bg-[#fcf8f5] p-5">
      <div className="flex items-center gap-2 text-[#b47e5d]">
        {icon}

        <p className="m-0 text-[11px] font-black uppercase tracking-[0.22em]">
          {title}
        </p>
      </div>

      <p
        className={`mb-0 mt-3 break-words text-[22px] font-bold tracking-[-0.045em] ${
          accent
            ? "text-[#b47e5d]"
            : "text-[#352b27]"
        }`}
      >
        {value || "—"}
      </p>
    </div>
  );
}