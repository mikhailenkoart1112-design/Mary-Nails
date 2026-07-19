"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";

import AnimatedSection from "@/components/ui/AnimatedSection";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";

type RawService = {
  id?: string;
  title?: string;
  shortDescription?: string;
  order?: number | string;
  active?: boolean | string | number;
};

type Service = {
  id: string;
  title: string;
  shortDescription: string;
  order: number;
  active: boolean;
};

function parseActive(value: unknown) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return true;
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

export default function ServicesPreview() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/services", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Не вдалося завантажити послуги."
          );
        }

        if (cancelled) {
          return;
        }

        const rawServices: RawService[] = Array.isArray(
          result.services
        )
          ? result.services
          : [];

        const preparedServices: Service[] = rawServices
          .map((service, index) => ({
            id:
              String(service.id || "").trim() ||
              `service-${index}`,
            title: String(service.title || "").trim(),
            shortDescription: String(
              service.shortDescription || ""
            ).trim(),
            order: Number(service.order) || index + 1,
            active: parseActive(service.active),
          }))
          .filter(
            (service) => service.active && service.title
          )
          .sort(
            (first, second) =>
              first.order - second.order
          );

        setServices(preparedServices);
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Помилка завантаження послуг.";

          setError(message);
          setServices([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadServices();

    return () => {
      cancelled = true;
    };
  }, []);

  const previewServices = useMemo(
    () => services.slice(0, 3),
    [services]
  );

  return (
    <AnimatedSection className="bg-white py-24">
      <Container>
        <SectionTitle
          eyebrow="Послуги"
          title="Основні процедури"
          description="Акуратний манікюр, професійне покриття та сучасний дизайн нігтів."
        />

        {loading ? (
          <div className="rounded-[34px] bg-[#fcf8f5] p-10 text-center">
            <Loader2
              size={28}
              className="mx-auto animate-spin text-[#b47e5d]"
            />

            <p className="mb-0 mt-4 text-sm font-bold text-[#817169]">
              Завантаження послуг...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-[34px] bg-red-50 p-8 text-center">
            <p className="m-0 text-sm font-bold text-red-500">
              {error}
            </p>
          </div>
        ) : previewServices.length === 0 ? (
          <div className="rounded-[34px] bg-[#fcf8f5] p-8 text-center">
            <p className="m-0 text-[15px] font-semibold text-[#817169]">
              Послуги скоро зʼявляться.
            </p>
          </div>
        ) : (
          <div className="grid gap-5">
            {previewServices.map((service) => (
              <article
                key={service.id}
                className="w-full rounded-[34px] bg-[#fcf8f5] p-[26px] shadow-[0_20px_50px_rgba(0,0,0,0.06)] sm:p-[30px]"
              >
                <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                  MARY NAILS
                </p>

                <h3 className="mb-0 mt-4 break-words text-[28px] font-bold leading-[1.2] tracking-[-0.055em] text-[#352b27]">
                  {service.title}
                </h3>

                {service.shortDescription && (
                  <p className="mb-0 mt-4 break-words text-[15px] leading-[1.75] text-[#77716b]">
                    {service.shortDescription}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            href="/services"
            className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-[#bd8060] px-7 py-4 text-sm font-extrabold text-white shadow-[0_18px_40px_rgba(174,115,84,0.28)]"
          >
            Усі послуги
            <ArrowRight className="ml-2" size={18} />
          </Link>
        </div>
      </Container>
    </AnimatedSection>
  );
}