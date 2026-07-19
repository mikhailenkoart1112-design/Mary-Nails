"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  open: boolean;
  onClose: () => void;
  initialServiceTitle?: string;
};

type Tab = "services" | "datetime";

type ServiceOption = {
  id: string;
  title: string;
  category: string;
  label: string;
  priceText: string;
  priceValue: number;
};

type PriceItem = {
  id?: string;
  category?: string;
  title?: string;
  label?: string;
  price?: string | number;
  order?: number;
  active?: boolean | string;
};

type ExistingBooking = {
  date?: string;
  time?: string;
  status?: string;
};

type BusySlot = {
  id?: string;
  date?: string;
  time?: string;
  reason?: string;
  active?: boolean | string;
};

type BookingRequest = {
  id: string;
  name: string;
  contact: string;
  service: string;
  services: string[];
  totalPrice: number;
  date: string;
  time: string;
  comment: string;
  createdAt: string;
  status: "new";
};

const allTimes = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

function normalize(value: string) {
  return value
    .toLowerCase()
    .replaceAll(" ", "")
    .replaceAll("/", "")
    .replaceAll("-", "")
    .trim();
}

function parsePrice(value: string | number | undefined) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  const text = String(value || "")
    .replace(/\s/g, "")
    .replace(",", ".");

  const match = text.match(/\d+(?:\.\d+)?/);

  return match ? Number(match[0]) : 0;
}

function formatPrice(value: number) {
  return `${value.toLocaleString("uk-UA")} грн`;
}

function displayServicePrice(service: ServiceOption) {
  if (service.priceText.trim()) {
    return service.priceText;
  }

  if (service.priceValue > 0) {
    return formatPrice(service.priceValue);
  }

  return "Ціну уточнюйте";
}

function isActiveValue(value: boolean | string | undefined) {
  if (value === undefined) {
    return true;
  }

  if (typeof value === "boolean") {
    return value;
  }

  const normalizedValue = String(value).trim().toLowerCase();

  return (
    normalizedValue === "true" ||
    normalizedValue === "1" ||
    normalizedValue === "yes" ||
    normalizedValue === "так"
  );
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toDateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}`;
}

function parseDateValue(value?: string) {
  if (!value) {
    return "";
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const ukrainianDate = value.match(/(\d{2})\.(\d{2})\.(\d{4})/);

  if (ukrainianDate) {
    return `${ukrainianDate[3]}-${ukrainianDate[2]}-${ukrainianDate[1]}`;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return toDateValue(parsed);
}

function parseTimeValue(value?: string) {
  if (!value) {
    return "";
  }

  if (value === "ALL_DAY") {
    return "ALL_DAY";
  }

  if (/^\d{2}:\d{2}$/.test(value)) {
    return value;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toLocaleTimeString("uk-UA", {
    timeZone: "Europe/Kyiv",
    hour: "2-digit",
    minute: "2-digit",
  });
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

function createRequestId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `request-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

export default function BookingModal({
  open,
  onClose,
  initialServiceTitle = "",
}: Props) {
  const [tab, setTab] = useState<Tab>("services");

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");

  const [serviceOptions, setServiceOptions] = useState<ServiceOption[]>(
    []
  );

  const [selectedServices, setSelectedServices] = useState<
    ServiceOption[]
  >([]);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [bookings, setBookings] = useState<ExistingBooking[]>([]);
  const [busySlots, setBusySlots] = useState<BusySlot[]>([]);

  const [activeMonthIndex, setActiveMonthIndex] = useState(0);

  const [loadingServices, setLoadingServices] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    const timer = window.setTimeout(() => {
      async function loadData() {
        setLoadingServices(true);
        setError("");

        try {
          const [pricesResponse, bookingsResponse, busyResponse] =
            await Promise.all([
              fetch("/api/prices", {
                method: "GET",
                cache: "no-store",
              }),
              fetch("/api/booking", {
                method: "GET",
                cache: "no-store",
              }),
              fetch("/api/busy-slots", {
                method: "GET",
                cache: "no-store",
              }),
            ]);

          const [pricesResult, bookingsResult, busyResult] =
            await Promise.all([
              pricesResponse.json(),
              bookingsResponse.json(),
              busyResponse.json(),
            ]);

          if (cancelled) {
            return;
          }

          const pricesList = Array.isArray(pricesResult.prices)
            ? (pricesResult.prices as PriceItem[])
            : [];

          const preparedServices = pricesList
            .filter((item) => isActiveValue(item.active))
            .sort(
              (first, second) =>
                Number(first.order || 0) -
                Number(second.order || 0)
            )
            .map((item, index) => {
              const title = String(item.title || "").trim();
              const label = String(item.label || "").trim();
              const category = String(item.category || "").trim();

              const displayTitle =
                title &&
                label &&
                normalize(title) !== normalize(label)
                  ? `${title} — ${label}`
                  : title || label || category || "Послуга";

              return {
                id:
                  String(item.id || "").trim() ||
                  `service-${index}-${normalize(displayTitle)}`,
                title: displayTitle,
                category,
                label,
                priceText: String(item.price || "").trim(),
                priceValue: parsePrice(item.price),
              };
            })
            .filter((item) => item.title.trim() !== "");

          setServiceOptions(preparedServices);

          const requests =
            bookingsResult.requests ||
            bookingsResult.bookings ||
            bookingsResult.data ||
            bookingsResult.items ||
            [];

          setBookings(Array.isArray(requests) ? requests : []);

          const slots =
            busyResult.busySlots ||
            busyResult.slots ||
            busyResult.data ||
            busyResult.items ||
            [];

          setBusySlots(Array.isArray(slots) ? slots : []);
        } catch {
          if (!cancelled) {
            setServiceOptions([]);
            setBookings([]);
            setBusySlots([]);
            setError("Не вдалося завантажити дані для запису.");
          }
        } finally {
          if (!cancelled) {
            setLoadingServices(false);
          }
        }
      }

      void loadData();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (
      !open ||
      !initialServiceTitle ||
      serviceOptions.length === 0
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      const normalizedInitial = normalize(initialServiceTitle);

      const foundService = serviceOptions.find((service) => {
        const values = [
          service.title,
          service.category,
          service.label,
        ].map(normalize);

        return values.some(
          (value) =>
            value === normalizedInitial ||
            value.includes(normalizedInitial) ||
            normalizedInitial.includes(value)
        );
      });

      if (!foundService) {
        return;
      }

      setSelectedServices((current) => {
        const exists = current.some(
          (service) => service.id === foundService.id
        );

        return exists
          ? current
          : [foundService, ...current];
      });
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, initialServiceTitle, serviceOptions]);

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

  const busyTimesByDate = useMemo(() => {
    const result: Record<string, string[]> = {};

    bookings.forEach((booking) => {
      const status = String(booking.status || "").toLowerCase();

      if (status !== "accepted" && status !== "confirmed") {
        return;
      }

      const bookingDate = parseDateValue(booking.date);
      const bookingTime = parseTimeValue(booking.time);

      if (!bookingDate || !bookingTime) {
        return;
      }

      if (!result[bookingDate]) {
        result[bookingDate] = [];
      }

      result[bookingDate].push(bookingTime);
    });

    busySlots.forEach((slot) => {
      if (!isActiveValue(slot.active)) {
        return;
      }

      const slotDate = parseDateValue(slot.date);
      const slotTime = parseTimeValue(slot.time);

      if (!slotDate || !slotTime) {
        return;
      }

      if (!result[slotDate]) {
        result[slotDate] = [];
      }

      result[slotDate].push(slotTime);
    });

    Object.keys(result).forEach((key) => {
      result[key] = Array.from(new Set(result[key]));
    });

    return result;
  }, [bookings, busySlots]);

  const totalPrice = useMemo(() => {
    return selectedServices.reduce(
      (sum, service) => sum + service.priceValue,
      0
    );
  }, [selectedServices]);

  const selectedServiceNames = useMemo(() => {
    return selectedServices.map((service) => service.title);
  }, [selectedServices]);

  function resetForm() {
    setTab("services");
    setName("");
    setContact("");
    setComment("");
    setSelectedServices([]);
    setDate("");
    setTime("");
    setError("");
    setActiveMonthIndex(0);
  }

  function closeModal() {
    if (isSending) {
      return;
    }

    resetForm();
    setSuccess(false);
    onClose();
  }

  function toggleService(service: ServiceOption) {
    setSelectedServices((current) => {
      const exists = current.some(
        (item) => item.id === service.id
      );

      if (exists) {
        return current.filter(
          (item) => item.id !== service.id
        );
      }

      return [...current, service];
    });

    setError("");
  }

  function removeService(id: string) {
    setSelectedServices((current) =>
      current.filter((service) => service.id !== id)
    );
  }

  function chooseDate(value: string, disabled: boolean) {
    if (disabled) {
      return;
    }

    setDate(value);
    setTime("");
    setError("");
  }

  async function submitRequest() {
    if (isSubmittingRef.current) {
      return;
    }

    if (
      !name.trim() ||
      !contact.trim() ||
      selectedServices.length === 0 ||
      !date ||
      !time
    ) {
      setError(
        "Заповніть імʼя, контакт, оберіть послугу, дату та час."
      );
      return;
    }

    const busyTimes = busyTimesByDate[date] || [];

    if (
      busyTimes.includes("ALL_DAY") ||
      busyTimes.includes(time)
    ) {
      setError(
        "Цей час уже зайнятий. Оберіть інший день або час."
      );
      return;
    }

    const serviceSummary = selectedServices
      .map((service) => {
        return `${service.title} — ${displayServicePrice(service)}`;
      })
      .join("; ");

    const fullServiceText =
      totalPrice > 0
        ? `${serviceSummary}. Разом: ${formatPrice(totalPrice)}`
        : serviceSummary;

    const requestData: BookingRequest = {
      id: createRequestId(),
      name: name.trim(),
      contact: contact.trim(),
      service: fullServiceText,
      services: selectedServiceNames,
      totalPrice,
      date,
      time,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
      status: "new",
    };

    isSubmittingRef.current = true;
    setIsSending(true);
    setError("");

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "createBooking",
          booking: requestData,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Не вдалося відправити заявку в Google Sheets."
        );
      }

      setSuccess(true);

      window.setTimeout(() => {
        resetForm();
        setSuccess(false);
        setIsSending(false);
        isSubmittingRef.current = false;
        onClose();
      }, 1400);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Не вдалося відправити заявку. Спробуйте ще раз.";

      setError(message);
      setIsSending(false);
      isSubmittingRef.current = false;
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#352b27]/45 p-2 backdrop-blur-md sm:p-5"
        >
          <motion.div
            initial={{
              y: 40,
              opacity: 0,
              scale: 0.97,
            }}
            animate={{
              y: 0,
              opacity: 1,
              scale: 1,
            }}
            exit={{
              y: 40,
              opacity: 0,
              scale: 0.97,
            }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[calc(100svh-16px)] w-full max-w-[700px] overflow-x-hidden overflow-y-auto rounded-[34px] border border-white bg-[#fcf8f5] shadow-[0_35px_110px_rgba(0,0,0,0.28)] sm:max-h-[94svh]"
          >
            <div className="sticky top-0 z-20 rounded-t-[34px] border-b border-[#eadfd8] bg-white/95 px-5 pb-4 pt-5 backdrop-blur-xl sm:px-7 sm:pt-7">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#b47e5d]">
                    MARY NAILS
                  </p>

                  <h2 className="mb-0 mt-2 break-words text-[38px] font-extrabold leading-none tracking-[-0.065em] text-[#352b27] sm:text-[48px]">
                    Записатися
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Закрити форму запису"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#eadfd8] bg-[#fcf8f5] text-[#352b27]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 rounded-[22px] border border-[#eadfd8] bg-[#fcf8f5] p-1.5">
                <button
                  type="button"
                  onClick={() => setTab("services")}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-[17px] border-none px-3 text-sm font-extrabold transition ${
                    tab === "services"
                      ? "bg-white text-[#352b27] shadow-[0_10px_25px_rgba(53,43,39,0.08)]"
                      : "bg-transparent text-[#8c7c74]"
                  }`}
                >
                  <ShoppingBag size={17} />
                  Послуги
                </button>

                <button
                  type="button"
                  onClick={() => setTab("datetime")}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-[17px] border-none px-3 text-sm font-extrabold transition ${
                    tab === "datetime"
                      ? "bg-white text-[#352b27] shadow-[0_10px_25px_rgba(53,43,39,0.08)]"
                      : "bg-transparent text-[#8c7c74]"
                  }`}
                >
                  <CalendarDays size={17} />
                  Дата і час
                </button>
              </div>
            </div>

            {success ? (
              <div className="p-5 sm:p-7">
                <div className="rounded-[30px] border border-[#eadfd8] bg-white p-8 text-center shadow-[0_22px_60px_rgba(53,43,39,0.07)]">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#bd8060] text-white">
                    <Check size={25} />
                  </div>

                  <p className="mb-0 mt-5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#b47e5d]">
                    Заявку відправлено
                  </p>

                  <h3 className="mb-0 mt-3 text-[32px] font-bold tracking-[-0.055em] text-[#352b27]">
                    Дякуємо!
                  </h3>

                  <p className="mb-0 mt-3 text-[15px] leading-7 text-[#817169]">
                    Майстриня звʼяжеться з вами для підтвердження
                    запису.
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitRequest();
                }}
                className="grid w-full min-w-0 gap-5 overflow-x-hidden p-5 sm:p-7"
              >
                <section className="grid gap-4 rounded-[30px] border border-[#eadfd8] bg-white p-5 shadow-[0_22px_60px_rgba(53,43,39,0.07)]">
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ваше імʼя"
                    className="min-h-[58px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[16px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
                  />

                  <input
                    value={contact}
                    onChange={(event) => setContact(event.target.value)}
                    placeholder="Instagram або телефон"
                    className="min-h-[58px] w-full rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 text-[16px] font-semibold text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
                  />
                </section>

                {tab === "services" && (
                  <>
                    <section className="grid w-full min-w-0 gap-4 px-1 sm:px-2">
                      <p className="m-0 pl-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                        Оберіть послуги
                      </p>

                      {loadingServices ? (
                        <div className="rounded-[28px] border border-[#eadfd8] bg-white px-5 py-6">
                          <p className="m-0 text-sm font-semibold text-[#817169]">
                            Завантаження послуг...
                          </p>
                        </div>
                      ) : serviceOptions.length === 0 ? (
                        <div className="rounded-[28px] border border-[#eadfd8] bg-white px-5 py-6">
                          <p className="m-0 text-sm font-semibold text-[#817169]">
                            Послуги поки не додані.
                          </p>
                        </div>
                      ) : (
                        <div className="grid w-full gap-4">
                          {serviceOptions.map((service) => {
                            const selected = selectedServices.some(
                              (item) => item.id === service.id
                            );

                            return (
                              <button
                                key={service.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  toggleService(service)
                                }
                                className={`grid min-h-[78px] w-full grid-cols-[minmax(0,1fr)_44px] items-center gap-4 rounded-[28px] border px-5 py-4 text-left transition ${
                                  selected
                                    ? "border-[#bd8060] bg-[#fff8f4] shadow-[0_16px_35px_rgba(189,128,96,0.12)]"
                                    : "border-[#dec9be] bg-white"
                                }`}
                              >
                                <span className="min-w-0">
                                  <span className="block break-words text-[14px] font-bold leading-[1.4] text-[#352b27]">
                                    {service.title}
                                  </span>

                                  <span className="mt-1.5 block text-[13px] font-bold leading-5 text-[#bd8060]">
                                    {displayServicePrice(service)}
                                  </span>
                                </span>

                                <span
                                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition ${
                                    selected
                                      ? "border-[#bd8060] bg-[#bd8060] text-white"
                                      : "border-[#dec9be] bg-[#fcf8f5] text-[#352b27]"
                                  }`}
                                >
                                  {selected ? (
                                    <Check size={17} />
                                  ) : (
                                    <Plus size={17} />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </section>

                    {selectedServices.length > 0 && (
                      <section className="mx-1 rounded-[30px] border border-[#eadfd8] bg-white p-5 shadow-[0_22px_60px_rgba(53,43,39,0.07)] sm:mx-2">
                        <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                          Ваш вибір
                        </p>

                        <div className="mt-4 grid gap-3">
                          {selectedServices.map((service) => (
                            <div
                              key={service.id}
                              className="grid min-h-[72px] w-full grid-cols-[minmax(0,1fr)_40px] items-center gap-3 rounded-[22px] border border-[#eadfd8] bg-[#fcf8f5] px-4 py-3"
                            >
                              <div className="min-w-0">
                                <p className="m-0 break-words text-[14px] font-bold leading-[1.4] text-[#352b27]">
                                  {service.title}
                                </p>

                                <p className="mb-0 mt-1.5 text-[13px] font-bold leading-5 text-[#bd8060]">
                                  {displayServicePrice(service)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeService(service.id)
                                }
                                aria-label="Видалити послугу"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-100 bg-white text-red-500"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          ))}
                        </div>

                        {totalPrice > 0 && (
                          <div className="mt-4 flex min-h-[60px] w-full items-center justify-between gap-4 rounded-[22px] bg-[#352b27] px-5 py-4 text-white">
                            <span className="text-[14px] font-extrabold">
                              Разом
                            </span>

                            <span className="shrink-0 text-[20px] font-black">
                              {formatPrice(totalPrice)}
                            </span>
                          </div>
                        )}
                      </section>
                    )}
                  </>
                )}

                {tab === "datetime" && (
                  <section className="rounded-[30px] border border-[#eadfd8] bg-white p-5 shadow-[0_22px_60px_rgba(53,43,39,0.07)]">
                    <div className="flex items-center gap-2">
                      <Clock3 size={17} color="#b47e5d" />

                      <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                        Виберіть дату і час
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between rounded-[24px] border border-[#eadfd8] bg-[#fcf8f5] p-3">
                      <button
                        type="button"
                        disabled={activeMonthIndex === 0}
                        onClick={() =>
                          setActiveMonthIndex((current) =>
                            Math.max(0, current - 1)
                          )
                        }
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#eadfd8] bg-white text-[#352b27] disabled:opacity-35"
                      >
                        <ChevronLeft size={21} />
                      </button>

                      <div className="text-center">
                        <p className="m-0 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                          {activeMonth.year}
                        </p>

                        <h3 className="mb-0 mt-1 capitalize text-[24px] font-bold tracking-[-0.05em] text-[#352b27]">
                          {activeMonth.label}
                        </h3>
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
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#eadfd8] bg-white text-[#352b27]"
                      >
                        <ChevronRight size={21} />
                      </button>
                    </div>

                    <div className="mt-5 grid grid-cols-7 gap-1 text-center text-[10px] font-black uppercase text-[#9d8f87]">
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
                        const sunday = day.getDay() === 0;
                        const past = isPastDate(value);

                        const busyTimes =
                          busyTimesByDate[value] || [];

                        const allDayBusy =
                          busyTimes.includes("ALL_DAY");

                        const fullyBusy =
                          allDayBusy ||
                          allTimes.every((availableTime) =>
                            busyTimes.includes(availableTime)
                          );

                        const disabled =
                          past || sunday || fullyBusy;

                        const selected = date === value;

                        return (
                          <button
                            key={value}
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                              chooseDate(value, disabled)
                            }
                            className={`flex h-11 items-center justify-center rounded-full border text-sm font-extrabold transition ${
                              selected
                                ? "border-[#bd8060] bg-[#bd8060] text-white"
                                : disabled
                                  ? "cursor-not-allowed border-[#f1e9e4] bg-[#fcf8f5] text-[#cec3bd]"
                                  : "border-[#eadfd8] bg-white text-[#352b27] hover:bg-[#f8eee9]"
                            }`}
                          >
                            {day.getDate()}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 rounded-[24px] border border-[#eadfd8] bg-[#fcf8f5] p-4">
                      <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                        Вільний час
                      </p>

                      {!date ? (
                        <p className="mb-0 mt-3 text-sm font-semibold text-[#817169]">
                          Оберіть день у календарі.
                        </p>
                      ) : (
                        <div className="mt-4 grid grid-cols-3 gap-2">
                          {allTimes.map((availableTime) => {
                            const busyTimes =
                              busyTimesByDate[date] || [];

                            const isBusy =
                              busyTimes.includes("ALL_DAY") ||
                              busyTimes.includes(availableTime);

                            const selected =
                              time === availableTime;

                            return (
                              <button
                                key={availableTime}
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  setTime(availableTime)
                                }
                                className={`min-h-[48px] rounded-full border px-3 text-sm font-extrabold transition ${
                                  selected
                                    ? "border-[#bd8060] bg-[#bd8060] text-white"
                                    : isBusy
                                      ? "cursor-not-allowed border-[#eee5e0] bg-white/50 text-[#c8bbb4]"
                                      : "border-[#eadfd8] bg-white text-[#352b27]"
                                }`}
                              >
                                {availableTime}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </section>
                )}

                <section className="rounded-[30px] border border-[#eadfd8] bg-white p-5 shadow-[0_22px_60px_rgba(53,43,39,0.07)]">
                  <p className="mb-3 mt-0 text-[16px] font-bold text-[#352b27]">
                    Коментар
                  </p>

                  <textarea
                    value={comment}
                    onChange={(event) =>
                      setComment(event.target.value)
                    }
                    rows={4}
                    className="w-full resize-none rounded-[22px] border border-[#dec9be] bg-[#fcf8f5] px-5 py-4 text-[15px] font-medium leading-6 text-[#352b27] outline-none transition focus:border-[#bd8060] focus:bg-white focus:ring-4 focus:ring-[#bd8060]/10"
                  />
                </section>

                {error && (
                  <div className="rounded-[24px] border border-red-100 bg-red-50 px-5 py-4">
                    <p className="m-0 text-sm font-bold text-red-500">
                      {error}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSending}
                  className="min-h-[58px] w-full rounded-full border-none bg-[#bd8060] px-6 py-4 text-[15px] font-extrabold text-white shadow-[0_20px_45px_rgba(174,115,84,0.3)] transition hover:bg-[#ad7356] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {isSending
                    ? "Відправляється..."
                    : totalPrice > 0
                      ? `Відправити заявку • ${formatPrice(
                          totalPrice
                        )}`
                      : "Відправити заявку"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}