"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Loader2,
  MapPin,
  Send,
} from "lucide-react";

import AnimatedSection from "@/components/ui/AnimatedSection";
import Container from "@/components/ui/Container";
import SectionTitle from "@/components/ui/SectionTitle";

type BooleanValue = boolean | string | number;

type Settings = {
  instagram?: string;
  address?: string;
  workingHours?: string;
  schedule?: string;

  showInstagram?: BooleanValue;
  showAddress?: BooleanValue;
  showWorkingHours?: BooleanValue;
};

function toBoolean(
  value: BooleanValue | undefined,
  fallback = true
) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return fallback;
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

function getInstagramName(value?: string) {
  const fallback = "@mary_.nails_studio";

  if (!value) {
    return fallback;
  }

  const clean = value
    .trim()
    .replace("https://www.instagram.com/", "")
    .replace("https://instagram.com/", "")
    .replace("http://www.instagram.com/", "")
    .replace("http://instagram.com/", "")
    .replace("www.instagram.com/", "")
    .replace("instagram.com/", "")
    .split("?")[0]
    .split("/")[0]
    .trim();

  if (!clean) {
    return fallback;
  }

  return clean.startsWith("@")
    ? clean
    : `@${clean}`;
}

export default function ContactPreview() {
  const [settings, setSettings] =
    useState<Settings>({});

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const response = await fetch(
          "/api/settings",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (
          !cancelled &&
          response.ok &&
          result.success
        ) {
          setSettings(result.settings || {});
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  const address =
    settings.address?.trim() || "";

  const workingHours =
    settings.workingHours?.trim() ||
    settings.schedule?.trim() ||
    "";

  const instagramName = getInstagramName(
    settings.instagram
  );

  const showAddress = toBoolean(
    settings.showAddress,
    true
  );

  const showWorkingHours = toBoolean(
    settings.showWorkingHours,
    true
  );

  const showInstagram = toBoolean(
    settings.showInstagram,
    true
  );

  const visibleCards = [
    showAddress && address,
    showWorkingHours && workingHours,
    showInstagram,
  ].filter(Boolean).length;

  return (
    <AnimatedSection className="bg-white py-24">
      <Container>
        <SectionTitle
          eyebrow="Контакти"
          title="Звʼязок та запис"
          description="Коротка контактна інформація. Усі деталі доступні на окремій сторінці."
        />

        {loading ? (
          <div className="rounded-[34px] bg-[#fcf8f5] p-10 text-center">
            <Loader2
              size={28}
              className="mx-auto animate-spin text-[#b47e5d]"
            />

            <p className="mb-0 mt-4 text-sm font-bold text-[#817169]">
              Завантаження контактів...
            </p>
          </div>
        ) : visibleCards > 0 ? (
          <div
            className={`grid gap-5 ${
              visibleCards === 3
                ? "md:grid-cols-3"
                : visibleCards === 2
                  ? "md:grid-cols-2"
                  : ""
            }`}
          >
            {showAddress && address && (
              <div className="rounded-[34px] bg-[#fcf8f5] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.06)]">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8eee9] text-[#b47e5d]">
                  <MapPin size={19} />
                </div>

                <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                  Адреса
                </p>

                <h3 className="mt-3 break-words text-[23px] font-bold tracking-[-0.04em] text-[#352b27]">
                  {address}
                </h3>
              </div>
            )}

            {showWorkingHours &&
              workingHours && (
                <div className="rounded-[34px] bg-[#fcf8f5] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.06)]">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8eee9] text-[#b47e5d]">
                    <Clock3 size={19} />
                  </div>

                  <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                    Графік
                  </p>

                  <h3 className="mt-3 break-words text-[23px] font-bold tracking-[-0.04em] text-[#352b27]">
                    {workingHours}
                  </h3>
                </div>
              )}

            {showInstagram && (
              <div className="rounded-[34px] bg-[#fcf8f5] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.06)]">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f8eee9] text-[#b47e5d]">
                  <Send size={19} />
                </div>

                <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#b47e5d]">
                  Instagram
                </p>

                <h3 className="mt-3 break-words text-[21px] font-bold tracking-[-0.04em] text-[#352b27]">
                  {instagramName}
                </h3>
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(
                new Event("open-booking")
              )
            }
            className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-[#bd8060] px-7 py-4 text-sm font-extrabold text-white shadow-[0_18px_40px_rgba(174,115,84,0.28)]"
          >
            Записатися
          </button>

          <Link
            href="/contacts"
            className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-[#fcf8f5] px-7 py-4 text-sm font-extrabold text-[#352b27]"
          >
            Усі контакти
            <ArrowRight
              className="ml-2"
              size={18}
            />
          </Link>
        </div>
      </Container>
    </AnimatedSection>
  );
}