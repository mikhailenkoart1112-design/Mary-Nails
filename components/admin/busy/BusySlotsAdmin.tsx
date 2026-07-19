"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Trash2,
  X,
} from "lucide-react";

type BusySlot = {
  id: string;
  date: string;
  time: string;
  reason: string;
  active: boolean;
};

const AUTH_KEY = "mary-nails-admin-auth";

const times = ["10:00", "12:00", "14:00"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toDateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`;
}

function formatDate(value: string) {
  if (!value) {
    return "Оберіть дату";
  }

  const parsed = new Date(`${value}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatTime(value: string) {
  return value === "ALL_DAY" ? "Весь день" : value;
}

function getMonths() {
  const result = [];
  const now = new Date();

  for (let index = 0; index < 120; index += 1) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() + index,
      1
    );

    result.push({
      label: date.toLocaleDateString("uk-UA", {
        month: "long",
      }),
      year: date.getFullYear(),
      month: date.getMonth(),
    });
  }

  return result;
}

function getMonthDays(year: number, month: number) {
  const totalDays = new Date(year, month + 1, 0).getDate();

  return Array.from(
    { length: totalDays },
    (_, index) => new Date(year, month, index + 1)
  );
}

function getMonthOffset(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();

  return day === 0 ? 6 : day - 1;
}

function isPastDate(value: string) {
  return value < toDateValue(new Date());
}

export default function BusySlotsAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);
  const [busySlots, setBusySlots] = useState<BusySlot[]>([]);

  const [date, setDate] = useState("");
  const [time, setTime] = useState(times[0]);
  const [allDay, setAllDay] = useState(false);
  const [reason, setReason] = useState("Зайнято");

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [activeMonthIndex, setActiveMonthIndex] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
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

  async function loadBusySlots() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/busy-slots", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError("Не вдалося завантажити зайняті дати.");
        setBusySlots([]);
        return;
      }

      setBusySlots(
        Array.isArray(result.busySlots)
          ? result.busySlots
          : []
      );
    } catch {
      setError("Помилка завантаження зайнятих дат.");
      setBusySlots([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!allowed) {
      return;
    }

    const timer = window.setTimeout(() => {
      loadBusySlots();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [allowed]);

  const months = useMemo(() => getMonths(), []);
  const activeMonth = months[activeMonthIndex];

  const monthDays = useMemo(
    () => getMonthDays(activeMonth.year, activeMonth.month),
    [activeMonth]
  );

  const monthOffset = useMemo(
    () => getMonthOffset(activeMonth.year, activeMonth.month),
    [activeMonth]
  );

  const sortedBusySlots = useMemo(() => {
    return [...busySlots]
      .filter((slot) => slot.active !== false)
      .sort((firstSlot, secondSlot) => {
        const first = `${firstSlot.date}-${firstSlot.time}`;
        const second = `${secondSlot.date}-${secondSlot.time}`;

        return first.localeCompare(second);
      });
  }, [busySlots]);

  function chooseDate(value: string) {
    if (isPastDate(value)) {
      return;
    }

    setDate(value);
    setCalendarOpen(false);
    setError("");
  }

  async function saveBusySlot() {
    if (!date) {
      setError("Оберіть дату.");
      return;
    }

    if (!allDay && !time) {
      setError("Оберіть час.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/busy-slots", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date,
          time: allDay ? "ALL_DAY" : time,
          reason:
            reason.trim() ||
            (allDay ? "Вихідний" : "Зайнято"),
          active: true,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || "Не вдалося зберегти зайнятий час."
        );
        return;
      }

      setDate("");
      setTime(times[0]);
      setAllDay(false);
      setReason("Зайнято");

      await loadBusySlots();
    } catch {
      setError("Помилка збереження зайнятого часу.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteBusySlot(id: string) {
    const confirmed = window.confirm(
      "Видалити цей зайнятий час?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(id);
    setError("");

    try {
      const response = await fetch(
        `/api/busy-slots?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError("Не вдалося видалити зайнятий час.");
        return;
      }

      setBusySlots((current) =>
        current.filter((slot) => slot.id !== id)
      );
    } catch {
      setError("Помилка видалення зайнятого часу.");
    } finally {
      setDeletingId("");
    }
  }

  if (!allowed) {
    return null;
  }

  return (
    <>
      <main className="min-h-screen bg-[#fcf8f5] px-[10px] py-6 sm:py-10">
        <div className="mx-auto w-full max-w-[980px]">
          <section className="w-full rounded-[34px] bg-white px-[30px] py-[30px] shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-sm font-extrabold text-[#b47e5d] no-underline"
            >
              <ArrowLeft size={18} />
              Назад в адмінку
            </Link>

            <p className="mb-0 mt-7 text-[12px] font-extrabold uppercase leading-5 tracking-[0.18em] text-[#b47e5d]">
              MARY NAILS ADMIN
            </p>

            <h1 className="mb-0 mt-4 text-[clamp(46px,10vw,72px)] font-extrabold leading-[0.96] tracking-[-0.065em] text-[#352b27]">
              Зайняті дати
            </h1>

            <p className="mb-0 mt-5 max-w-[700px] text-[16px] leading-[1.75] text-[#77716b]">
              Закрийте окремий час або весь день. Клієнти не
              зможуть вибрати цей слот під час запису.
            </p>
          </section>

          <section className="mt-6 w-full rounded-[34px] bg-white px-[30px] py-[30px] shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <p className="m-0 text-[12px] font-extrabold uppercase leading-5 tracking-[0.18em] text-[#b47e5d]">
              Новий слот
            </p>

            <h2 className="mb-0 mt-4 text-[27px] font-bold leading-[1.22] tracking-[-0.055em] text-[#2b2826]">
              Додати зайнятий час
            </h2>

            <div className="mt-7 grid gap-5">
              <label>
                <span className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                  Дата
                </span>

                <button
                  type="button"
                  onClick={() => setCalendarOpen(true)}
                  className="mt-3 flex min-h-[58px] w-full items-center justify-between rounded-[22px] border border-[#c99b7a]/20 bg-[#fcf8f5] px-5 text-left text-[16px] font-bold text-[#352b27]"
                >
                  <span>{formatDate(date)}</span>
                  <CalendarDays size={20} color="#b47e5d" />
                </button>
              </label>

              <button
                type="button"
                onClick={() =>
                  setAllDay((current) => !current)
                }
                className={`flex min-h-[58px] w-full items-center gap-3 rounded-[22px] border px-5 text-left text-[15px] font-extrabold transition ${
                  allDay
                    ? "border-[#bd8060] bg-[#bd8060] text-white"
                    : "border-[#c99b7a]/20 bg-[#fcf8f5] text-[#352b27]"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    allDay
                      ? "border-white bg-white"
                      : "border-[#b8a39a] bg-white"
                  }`}
                >
                  {allDay && (
                    <span className="h-3 w-3 rounded-full bg-[#bd8060]" />
                  )}
                </span>

                Позначити весь день зайнятим
              </button>

              {!allDay && (
                <div>
                  <p className="m-0 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                    Час
                  </p>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-[22px] bg-[#fcf8f5] p-2">
                    {times.map((item) => {
                      const selected = time === item;

                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTime(item)}
                          className={`min-h-[48px] rounded-full border-none text-sm font-extrabold transition ${
                            selected
                              ? "bg-[#bd8060] text-white shadow-[0_14px_30px_rgba(174,115,84,0.26)]"
                              : "bg-white text-[#352b27]"
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <label>
                <span className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                  Причина
                </span>

                <input
                  value={reason}
                  onChange={(event) =>
                    setReason(event.target.value)
                  }
                  placeholder="Зайнято"
                  className="mt-3 min-h-[58px] w-full rounded-[22px] border border-[#c99b7a]/20 bg-[#fcf8f5] px-5 text-[16px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#b47e5d]/55 focus:ring-4 focus:ring-[#b47e5d]/10"
                />
              </label>

              {error && (
                <div className="rounded-[20px] bg-red-50 px-5 py-4">
                  <p className="m-0 text-sm font-bold text-red-500">
                    {error}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={saveBusySlot}
                disabled={saving}
                className="min-h-[54px] w-full rounded-full border-none bg-[#bd8060] px-6 py-4 text-[15px] font-extrabold text-white shadow-[0_18px_40px_rgba(174,115,84,0.28)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {saving ? "Зберігається..." : "Зберегти"}
              </button>
            </div>
          </section>

          <section className="mt-6 w-full rounded-[34px] bg-white px-[30px] py-[30px] shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <p className="m-0 text-[12px] font-extrabold uppercase leading-5 tracking-[0.18em] text-[#b47e5d]">
              Список
            </p>

            <h2 className="mb-0 mt-4 text-[27px] font-bold leading-[1.22] tracking-[-0.055em] text-[#2b2826]">
              Активні зайняті слоти
            </h2>

            {loading ? (
              <div className="mt-6 flex items-center justify-center gap-3 rounded-[24px] bg-[#fcf8f5] px-5 py-6 text-sm font-bold text-[#77716b]">
                <Loader2
                  className="animate-spin"
                  size={20}
                  color="#b47e5d"
                />
                Завантаження...
              </div>
            ) : sortedBusySlots.length === 0 ? (
              <div className="mt-6 rounded-[24px] bg-[#fcf8f5] px-5 py-6 text-center">
                <p className="m-0 text-sm font-semibold text-[#77716b]">
                  Поки немає зайнятих дат.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4">
                {sortedBusySlots.map((slot) => (
                  <article
                    key={slot.id}
                    className="rounded-[28px] bg-[#fcf8f5] p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="m-0 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                          {formatTime(slot.time)}
                        </p>

                        <h3 className="mb-0 mt-3 break-words text-[23px] font-bold tracking-[-0.045em] text-[#352b27]">
                          {formatDate(slot.date)}
                        </h3>

                        <p className="mb-0 mt-3 break-words text-[15px] leading-7 text-[#77716b]">
                          {slot.reason || "Зайнято"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          deleteBusySlot(slot.id)
                        }
                        disabled={deletingId === slot.id}
                        aria-label="Видалити зайнятий слот"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-none bg-white text-red-500 shadow-[0_10px_25px_rgba(0,0,0,0.05)] disabled:opacity-50"
                      >
                        {deletingId === slot.id ? (
                          <Loader2
                            className="animate-spin"
                            size={17}
                          />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <AnimatePresence>
        {calendarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCalendarOpen(false)}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-[#352b27]/40 p-3 backdrop-blur-md sm:items-center"
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 45,
                scale: 0.97,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 45,
                scale: 0.97,
              }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[520px] rounded-[34px] bg-white p-5 shadow-[0_30px_100px_rgba(0,0,0,0.24)] sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="m-0 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                    Календар
                  </p>

                  <h3 className="mb-0 mt-3 text-[30px] font-bold tracking-[-0.055em] text-[#352b27]">
                    Оберіть дату
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setCalendarOpen(false)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-none bg-[#fcf8f5] text-[#352b27]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-[24px] bg-[#fcf8f5] p-3">
                <button
                  type="button"
                  disabled={activeMonthIndex === 0}
                  onClick={() =>
                    setActiveMonthIndex((current) =>
                      Math.max(0, current - 1)
                    )
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full border-none bg-white text-[#352b27] disabled:opacity-35"
                >
                  <ChevronLeft size={21} />
                </button>

                <div className="text-center">
                  <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                    {activeMonth.year}
                  </p>

                  <h4 className="mb-0 mt-1 capitalize text-[24px] font-bold tracking-[-0.05em] text-[#352b27]">
                    {activeMonth.label}
                  </h4>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveMonthIndex((current) =>
                      Math.min(
                        months.length - 1,
                        current + 1
                      )
                    )
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full border-none bg-white text-[#352b27]"
                >
                  <ChevronRight size={21} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-black uppercase tracking-[0.08em] text-[#9d8f87]">
                <span>ПН</span>
                <span>ВТ</span>
                <span>СР</span>
                <span>ЧТ</span>
                <span>ПТ</span>
                <span>СБ</span>
                <span>НД</span>
              </div>

              <div className="mt-3 grid grid-cols-7 gap-1.5">
                {Array.from({ length: monthOffset }).map(
                  (_, index) => (
                    <div
                      key={`empty-${index}`}
                      className="h-11"
                    />
                  )
                )}

                {monthDays.map((day) => {
                  const value = toDateValue(day);
                  const disabled = isPastDate(value);
                  const selected = date === value;

                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={disabled}
                      onClick={() => chooseDate(value)}
                      className={`flex h-11 items-center justify-center rounded-full border-none text-sm font-extrabold transition ${
                        selected
                          ? "bg-[#bd8060] text-white"
                          : disabled
                            ? "cursor-not-allowed bg-[#fcf8f5] text-[#cec3bd]"
                            : "bg-[#fcf8f5] text-[#352b27] hover:bg-[#f8eee9]"
                      }`}
                    >
                      {day.getDate()}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}