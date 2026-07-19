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
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  order: number;
  active: boolean;
};

type RawBlogPost = Partial<BlogPost> & {
  active?: boolean | string;
};

type BlogField =
  | "title"
  | "slug"
  | "excerpt"
  | "content"
  | "order";

const AUTH_KEY = "mary-nails-admin-auth";

function createPostId() {
  return `blog-${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}`;
}

function createEmptyPost(order: number): BlogPost {
  return {
    id: createPostId(),
    title: "",
    slug: "",
    excerpt: "",
    content: "",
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

function createSlug(value: string) {
  const replacements: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "h",
    ґ: "g",
    д: "d",
    е: "e",
    є: "ye",
    ж: "zh",
    з: "z",
    и: "y",
    і: "i",
    ї: "yi",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "kh",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "shch",
    ь: "",
    ю: "yu",
    я: "ya",
  };

  return value
    .toLowerCase()
    .split("")
    .map((symbol) => replacements[symbol] ?? symbol)
    .join("")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export default function BlogAdmin() {
  const router = useRouter();

  const [allowed, setAllowed] = useState(false);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [persistedIds, setPersistedIds] = useState<Set<string>>(
    () => new Set()
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [changingStatusId, setChangingStatusId] = useState("");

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

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/blog?admin=true", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Не вдалося завантажити блог."
        );
      }

      const rawPosts: RawBlogPost[] = Array.isArray(
        result.posts
      )
        ? result.posts
        : [];

      const preparedPosts: BlogPost[] = rawPosts
        .map((post, index) => ({
          id:
            String(post.id || "").trim() ||
            createPostId(),
          title: String(post.title || ""),
          slug: String(post.slug || ""),
          excerpt: String(post.excerpt || ""),
          content: String(post.content || ""),
          order: Number(post.order) || index + 1,
          active: parseActive(post.active),
        }))
        .sort(
          (first, second) =>
            first.order - second.order
        );

      setPosts(preparedPosts);

      setPersistedIds(
        new Set(
          preparedPosts.map((post) => post.id)
        )
      );
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Помилка завантаження блогу.";

      setError(message);
      setPosts([]);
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
      void loadPosts();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [allowed, loadPosts]);

  const nextOrder = useMemo(() => {
    if (posts.length === 0) {
      return 1;
    }

    return (
      Math.max(
        ...posts.map((post) =>
          Number(post.order || 0)
        )
      ) + 1
    );
  }, [posts]);

  function updatePost(
    index: number,
    field: BlogField,
    value: string | number
  ) {
    setPosts((current) =>
      current.map((post, postIndex) =>
        postIndex === index
          ? {
              ...post,
              [field]: value,
            }
          : post
      )
    );

    setError("");
    setSuccess("");
  }

  function updateTitle(index: number, value: string) {
    setPosts((current) =>
      current.map((post, postIndex) => {
        if (postIndex !== index) {
          return post;
        }

        return {
          ...post,
          title: value,
          slug: post.slug.trim()
            ? post.slug
            : createSlug(value),
        };
      })
    );

    setError("");
    setSuccess("");
  }

  function generateSlug(index: number) {
    setPosts((current) =>
      current.map((post, postIndex) =>
        postIndex === index
          ? {
              ...post,
              slug: createSlug(post.title),
            }
          : post
      )
    );

    setError("");
    setSuccess("");
  }

  function addPost() {
    setPosts((current) => [
      ...current,
      createEmptyPost(nextOrder),
    ]);

    setError("");
    setSuccess("");
  }

  async function savePosts() {
    const normalizedPosts = posts.map(
      (post, index) => ({
        ...post,
        title: post.title.trim(),
        slug:
          createSlug(post.slug) ||
          createSlug(post.title),
        excerpt: post.excerpt.trim(),
        content: post.content.trim(),
        order: Number(post.order) || index + 1,
      })
    );

    const invalidPost = normalizedPosts.find(
      (post) =>
        !post.title ||
        !post.slug ||
        !post.content
    );

    if (invalidPost) {
      setError(
        "У кожній статті заповніть назву, slug і текст."
      );
      return;
    }

    const uniqueSlugs = new Set(
      normalizedPosts.map((post) => post.slug)
    );

    if (uniqueSlugs.size !== normalizedPosts.length) {
      setError(
        "Slug статей не повинні повторюватися."
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      for (const post of normalizedPosts) {
        const response = await fetch("/api/blog", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "saveBlogPost",
            post,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              `Не вдалося зберегти статтю: ${post.title}`
          );
        }
      }

      const sortedPosts = [...normalizedPosts].sort(
        (first, second) =>
          first.order - second.order
      );

      setPosts(sortedPosts);

      setPersistedIds(
        new Set(
          sortedPosts.map((post) => post.id)
        )
      );

      setSuccess("Статті успішно збережено.");
    } catch (saveError) {
      const message =
        saveError instanceof Error
          ? saveError.message
          : "Помилка збереження блогу.";

      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function togglePostStatus(
    post: BlogPost,
    index: number
  ) {
    const newActive = !post.active;

    setPosts((current) =>
      current.map((item, postIndex) =>
        postIndex === index
          ? {
              ...item,
              active: newActive,
            }
          : item
      )
    );

    setError("");
    setSuccess("");

    if (!persistedIds.has(post.id)) {
      return;
    }

    setChangingStatusId(post.id);

    try {
      const response = await fetch("/api/blog", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "setBlogPostActive",
          id: post.id,
          active: newActive,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Не вдалося змінити видимість."
        );
      }

      setSuccess(
        newActive
          ? "Статтю увімкнено."
          : "Статтю приховано."
      );
    } catch (statusError) {
      setPosts((current) =>
        current.map((item, postIndex) =>
          postIndex === index
            ? {
                ...item,
                active: post.active,
              }
            : item
        )
      );

      const message =
        statusError instanceof Error
          ? statusError.message
          : "Помилка зміни видимості.";

      setError(message);
    } finally {
      setChangingStatusId("");
    }
  }

  async function deletePost(
    post: BlogPost,
    index: number
  ) {
    const confirmed = window.confirm(
      `Видалити статтю «${
        post.title || "Без назви"
      }»?`
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(post.id);
    setError("");
    setSuccess("");

    try {
      if (persistedIds.has(post.id)) {
        const response = await fetch("/api/blog", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "deleteBlogPost",
            id: post.id,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Не вдалося видалити статтю."
          );
        }
      }

      setPosts((current) =>
        current.filter(
          (_, postIndex) => postIndex !== index
        )
      );

      setPersistedIds((current) => {
        const updated = new Set(current);
        updated.delete(post.id);
        return updated;
      });

      setSuccess("Статтю видалено.");
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Помилка видалення статті.";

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
            Блог
          </h1>

          <p className="mb-0 mt-5 max-w-[700px] text-[16px] leading-[1.75] text-[#77716b]">
            Додавайте статті, змінюйте назви,
            короткі описи, основний текст,
            порядок та видимість.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => void savePosts()}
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
              onClick={() => void loadPosts()}
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-[#fcf8f5] px-5 text-sm font-extrabold text-[#352b27] disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Оновити
            </button>

            <button
              type="button"
              onClick={addPost}
              disabled={saving || loading}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[#eadfd8] bg-white px-5 text-sm font-extrabold text-[#352b27] shadow-[0_12px_30px_rgba(0,0,0,0.05)] disabled:opacity-50"
            >
              <Plus size={18} />
              Додати статтю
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
              Завантаження статей...
            </p>
          </section>
        ) : posts.length === 0 ? (
          <section className="mt-6 rounded-[34px] bg-white px-[30px] py-10 text-center shadow-[0_22px_60px_rgba(0,0,0,0.07)]">
            <FileText
              size={30}
              className="mx-auto text-[#b47e5d]"
            />

            <h2 className="mb-0 mt-5 text-[27px] font-bold tracking-[-0.05em] text-[#352b27]">
              Статей поки немає
            </h2>

            <p className="mb-0 mt-3 text-[15px] leading-7 text-[#77716b]">
              Додайте першу статтю для блогу.
            </p>

            <button
              type="button"
              onClick={addPost}
              className="mt-6 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-none bg-[#bd8060] px-6 text-sm font-extrabold text-white"
            >
              <Plus size={18} />
              Додати статтю
            </button>
          </section>
        ) : (
          <section className="mt-6 grid gap-6">
            {posts.map((post, index) => (
              <article
                key={post.id}
                className="w-full rounded-[34px] bg-white p-[26px] shadow-[0_22px_60px_rgba(0,0,0,0.07)] sm:p-[30px]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#b47e5d]">
                      Стаття {index + 1}
                    </p>

                    <h2 className="mb-0 mt-3 break-words text-[25px] font-bold leading-[1.2] tracking-[-0.045em] text-[#352b27]">
                      {post.title || "Нова стаття"}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void deletePost(post, index)
                    }
                    disabled={deletingId === post.id}
                    aria-label="Видалити статтю"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-red-100 bg-red-50 text-red-500 disabled:opacity-50"
                  >
                    {deletingId === post.id ? (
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
                    value={post.title}
                    placeholder="Як доглядати за манікюром"
                    onChange={(value) =>
                      updateTitle(index, value)
                    }
                  />

                  <div>
                    <Field
                      label="Slug"
                      value={post.slug}
                      placeholder="yak-dohliadaty-za-manikiurom"
                      onChange={(value) =>
                        updatePost(
                          index,
                          "slug",
                          value
                        )
                      }
                    />

                    <button
                      type="button"
                      onClick={() =>
                        generateSlug(index)
                      }
                      className="mt-3 min-h-[42px] rounded-full border border-[#eadfd8] bg-[#fcf8f5] px-5 text-xs font-extrabold text-[#352b27]"
                    >
                      Створити slug з назви
                    </button>
                  </div>

                  <Field
                    label="Короткий опис"
                    value={post.excerpt}
                    placeholder="Короткий опис, який буде показаний у картці статті"
                    textarea
                    rows={4}
                    onChange={(value) =>
                      updatePost(
                        index,
                        "excerpt",
                        value
                      )
                    }
                  />

                  <Field
                    label="Текст статті"
                    value={post.content}
                    placeholder="Напишіть основний текст статті..."
                    textarea
                    rows={12}
                    onChange={(value) =>
                      updatePost(
                        index,
                        "content",
                        value
                      )
                    }
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Порядок"
                      value={String(post.order)}
                      placeholder="1"
                      type="number"
                      onChange={(value) =>
                        updatePost(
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
                          void togglePostStatus(
                            post,
                            index
                          )
                        }
                        disabled={
                          changingStatusId === post.id
                        }
                        className={`mt-3 flex min-h-[56px] w-full items-center justify-between rounded-[20px] border px-5 text-sm font-extrabold transition disabled:opacity-50 ${
                          post.active
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-100 bg-red-50 text-red-500"
                        }`}
                      >
                        <span>
                          {post.active
                            ? "Показується на сайті"
                            : "Приховано"}
                        </span>

                        {changingStatusId ===
                        post.id ? (
                          <Loader2
                            size={18}
                            className="animate-spin"
                          />
                        ) : post.active ? (
                          <Eye size={18} />
                        ) : (
                          <EyeOff size={18} />
                        )}
                      </button>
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

function Field({
  label,
  value,
  placeholder,
  textarea = false,
  rows = 4,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  textarea?: boolean;
  rows?: number;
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
          rows={rows}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="mt-3 w-full resize-y rounded-[20px] border border-[#dec9be] bg-[#fcf8f5] px-5 py-4 text-[15px] font-semibold leading-7 text-[#352b27] outline-none placeholder:text-[#aa9b93] focus:border-[#bd8060] focus:ring-4 focus:ring-[#bd8060]/10"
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