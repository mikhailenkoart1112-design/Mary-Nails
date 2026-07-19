/* eslint-disable @next/next/no-img-element */
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  AnimatePresence,
  motion,
} from "framer-motion";
import {
  Image as ImageIcon,
  Loader2,
  X,
} from "lucide-react";

type GalleryItem = {
  id?: string;
  ID?: string;

  title?: string;
  Title?: string;

  imageUrl?: string;
  ImageUrl?: string;
  image?: string;
  Image?: string;
  url?: string;
  Url?: string;

  order?: number;
  Order?: number;

  active?: boolean | string | number;
  Active?: boolean | string | number;
};

function getTitle(item: GalleryItem) {
  return String(
    item.title ||
      item.Title ||
      "Робота MARY NAILS"
  ).trim();
}

function getOrder(item: GalleryItem) {
  return Number(
    item.order ??
      item.Order ??
      0
  );
}

function getId(item: GalleryItem) {
  return (
    String(item.id || item.ID || "").trim() ||
    `${getTitle(item)}-${getOrder(item)}`
  );
}

function getActive(item: GalleryItem) {
  const value =
    item.active ??
    item.Active;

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

function getImage(item: GalleryItem) {
  return String(
    item.imageUrl ||
      item.ImageUrl ||
      item.image ||
      item.Image ||
      item.url ||
      item.Url ||
      ""
  ).trim();
}

function getDriveId(url: string) {
  const fileMatch = url.match(
    /\/file\/d\/([^/]+)/
  );

  if (fileMatch?.[1]) {
    return fileMatch[1];
  }

  const directMatch = url.match(
    /\/d\/([^/]+)/
  );

  if (directMatch?.[1]) {
    return directMatch[1];
  }

  const idMatch = url.match(
    /[?&]id=([^&]+)/
  );

  return idMatch?.[1] || "";
}

function getImageSources(url: string) {
  const cleanUrl = url.trim();

  if (!cleanUrl) {
    return [];
  }

  const driveId = getDriveId(cleanUrl);

  if (!driveId) {
    return [cleanUrl];
  }

  return Array.from(
    new Set([
      `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`,
      `https://lh3.googleusercontent.com/d/${driveId}=w1600`,
      `https://drive.google.com/uc?export=view&id=${driveId}`,
      cleanUrl,
    ])
  );
}

export default function GallerySection() {
  const [gallery, setGallery] =
    useState<GalleryItem[]>([]);

  const [activeWork, setActiveWork] =
    useState<GalleryItem | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadGallery() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/gallery",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result =
          await response.json();

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.message ||
              "Не вдалося завантажити галерею."
          );
        }

        if (!cancelled) {
          setGallery(
            Array.isArray(result.gallery)
              ? result.gallery
              : []
          );
        }
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof Error
              ? loadError.message
              : "Помилка завантаження галереї.";

          setError(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadGallery();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeWork) {
      return;
    }

    const oldOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        oldOverflow;
    };
  }, [activeWork]);

  const works = useMemo(() => {
    return [...gallery]
      .filter((item) => getActive(item))
      .filter((item) =>
        Boolean(getImage(item))
      )
      .sort(
        (first, second) =>
          getOrder(first) -
          getOrder(second)
      );
  }, [gallery]);

  return (
    <>
      <section className="relative isolate min-h-screen w-full overflow-x-hidden pb-24">
        {/* Один правильний фон для телефона і комп’ютера */}
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/images/gallery-bg.png')",
          }}
        />

        <div className="pointer-events-none fixed inset-0 z-10 bg-[linear-gradient(180deg,rgba(252,248,245,0.58)_0%,rgba(252,248,245,0.35)_45%,rgba(252,248,245,0.62)_100%)]" />

        <div className="relative z-20 mx-auto w-full max-w-[980px] px-[10px]">
          {loading ? (
            <StatusCard>
              <Loader2
                size={30}
                className="mx-auto animate-spin text-[#b47e5d]"
              />

              <h2 className="mb-0 mt-4 text-[24px] font-bold text-[#352b27]">
                Завантажуємо галерею...
              </h2>
            </StatusCard>
          ) : error ? (
            <div className="w-full rounded-[34px] bg-red-50/95 p-8 text-center shadow-[0_22px_60px_rgba(0,0,0,0.05)]">
              <p className="m-0 text-sm font-bold text-red-500">
                {error}
              </p>
            </div>
          ) : works.length === 0 ? (
            <StatusCard>
              <ImageIcon
                size={30}
                className="mx-auto text-[#b47e5d]"
              />

              <p className="mb-0 mt-4 text-[15px] font-semibold text-[#817169]">
                Роботи скоро зʼявляться.
              </p>
            </StatusCard>
          ) : (
            <div className="grid w-full gap-6">
              {works.map(
                (work, index) => {
                  const title =
                    getTitle(work);

                  const imageUrl =
                    getImage(work);

                  return (
                    <motion.article
  key={getId(work)}
  initial={{ opacity: 0, y: 18 }}
  whileInView={{ opacity: 1, y: 0 }}
  whileHover={{ y: -3 }}
  viewport={{ once: true }}
  transition={{
    duration: 0.38,
    delay: index * 0.035,
  }}
  className="w-full"
>
  <button
    type="button"
    onClick={() => setActiveWork(work)}
    className="block w-full border-0 bg-transparent p-0"
  >
    <div className="aspect-[4/5] w-full overflow-hidden rounded-[34px]">
      <SmartImage
        key={imageUrl}
        src={imageUrl}
        alt={title}
        className="block h-full w-full object-cover object-center"
      />
    </div>
  </button>
</motion.article>
                  );
                }
              )}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
  {activeWork && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => setActiveWork(null)}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(event) => event.stopPropagation()}
        className="relative"
      >
        <SmartImage
          key={getImage(activeWork)}
          src={getImage(activeWork)}
          alt={getTitle(activeWork)}
          className="block max-h-[90svh] max-w-[94vw] rounded-[28px] object-contain"
        />

        <button
          type="button"
          onClick={() => setActiveWork(null)}
          aria-label="Закрити фото"
          className="absolute right-3 top-3 z-20 flex h-12 w-12 items-center justify-center rounded-full border-0 bg-white text-[#352b27] shadow-lg"
        >
          <X size={24} />
        </button>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
    </>
  );
}

function StatusCard({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="w-full rounded-[34px] bg-white/95 p-8 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)] backdrop-blur-md">
      {children}
    </div>
  );
}

function SmartImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const sources = useMemo(
    () => getImageSources(src),
    [src]
  );

  const [sourceIndex, setSourceIndex] =
    useState(0);

  if (
    sources.length === 0 ||
    sourceIndex >= sources.length
  ) {
    return (
      <EmptyImage title={alt} />
    );
  }

  return (
    <img
      src={sources[sourceIndex]}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() =>
        setSourceIndex(
          (current) => current + 1
        )
      }
    />
  );
}

function EmptyImage({
  title,
}: {
  title: string;
}) {
  return (
    <div className="flex h-full min-h-[280px] w-full items-center justify-center bg-[#f4e8e2] px-5 text-center">
      <div className="min-w-0">
        <ImageIcon
          size={28}
          className="mx-auto text-[#b47e5d]"
        />

        <p className="mt-3 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
          MARY NAILS
        </p>

        <p className="mt-3 max-w-full break-words text-[27px] font-bold leading-[1.3] tracking-[-0.055em] text-[#352b27] [overflow-wrap:anywhere]">
          {title}
        </p>

        <p className="mt-2 text-sm text-[#817169]">
          Фото не завантажилось
        </p>
      </div>
    </div>
  );
}