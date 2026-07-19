"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Plus, X } from "lucide-react";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  order: number;
  active: boolean;
};

export default function BlogSection() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [visibleCount, setVisibleCount] = useState(3);
  const [selectedPost, setSelectedPost] =
    useState<BlogPost | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBlog() {
      try {
        const response = await fetch("/api/blog", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          setError("Не вдалося завантажити статті.");
          return;
        }

        setPosts(result.posts || []);
      } catch {
        setError("Помилка завантаження блогу.");
      } finally {
        setLoading(false);
      }
    }

    void loadBlog();
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedPost
      ? "hidden"
      : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedPost]);

  const sortedPosts = useMemo(() => {
    return [...posts]
      .filter((post) => post.active !== false)
      .sort(
        (first, second) =>
          Number(first.order) - Number(second.order)
      );
  }, [posts]);

  const visiblePosts = sortedPosts.slice(0, visibleCount);
  const hasMore = visibleCount < sortedPosts.length;

  return (
    <>
      <section className="relative isolate min-h-screen w-full">
        {/* Зафіксоване фонове фото */}
        <div
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-[position:58%_center] bg-no-repeat sm:bg-[position:center_42%]"
          style={{
            backgroundImage: "url('/images/blog-bg.png')",
          }}
        />

        {/* Світлий градієнт поверх фото */}
        <div className="pointer-events-none fixed inset-0 z-10 bg-[linear-gradient(180deg,rgba(252,248,245,0.72)_0%,rgba(252,248,245,0.52)_34%,rgba(252,248,245,0.62)_68%,rgba(252,248,245,0.82)_100%)]" />

        <div className="pointer-events-none fixed inset-0 z-10 bg-[#fcf8f5]/5" />

        {/* Контент */}
        <div className="relative z-20 w-full">
          {loading ? (
            <div
              style={{
                width: "100%",
                boxSizing: "border-box",
                borderRadius: "34px",
                background: "rgba(255,255,255,0.95)",
                padding: "38px 30px",
                textAlign: "center",
                boxShadow:
                  "0 22px 60px rgba(0,0,0,0.07)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              <Loader2
                className="mx-auto animate-spin"
                size={30}
                color="#b47e5d"
              />

              <p
                style={{
                  marginTop: "16px",
                  marginBottom: 0,
                  fontWeight: 700,
                  color: "#77716b",
                }}
              >
                Завантажуємо статті...
              </p>
            </div>
          ) : error ? (
            <div
              style={{
                width: "100%",
                boxSizing: "border-box",
                borderRadius: "34px",
                background: "rgba(255,241,241,0.96)",
                padding: "38px 30px",
                textAlign: "center",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontWeight: 700,
                  color: "#ef4444",
                }}
              >
                {error}
              </p>
            </div>
          ) : sortedPosts.length === 0 ? (
            <div
              style={{
                width: "100%",
                boxSizing: "border-box",
                borderRadius: "34px",
                background: "rgba(255,255,255,0.95)",
                padding: "38px 30px",
                textAlign: "center",
                boxShadow:
                  "0 22px 60px rgba(0,0,0,0.07)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#77716b",
                }}
              >
                Статті скоро зʼявляться.
              </p>
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  width: "100%",
                  gap: "24px",
                }}
              >
                {visiblePosts.map((post, index) => (
                  <motion.button
                    key={post.id}
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    initial={{
                      opacity: 0,
                      y: 18,
                      filter: "blur(8px)",
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                    }}
                    whileHover={{
                      y: -3,
                    }}
                    viewport={{
                      once: true,
                      margin: "-50px",
                    }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.04,
                      ease: "easeOut",
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      boxSizing: "border-box",
                      overflow: "hidden",
                      border: "none",
                      borderRadius: "34px",
                      background:
                        "rgba(255,255,255,0.96)",
                      padding: "26px 30px 32px",
                      textAlign: "left",
                      cursor: "pointer",
                      boxShadow:
                        "0 22px 60px rgba(0,0,0,0.07)",
                      backdropFilter: "blur(10px)",
                      WebkitBackdropFilter: "blur(10px)",
                    }}
                  >
                    <p
                      style={{
                        margin: 0,
                        fontSize: "12px",
                        lineHeight: "20px",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.18em",
                        color: "#b47e5d",
                      }}
                    >
                      MARY NAILS
                    </p>

                    <h2
                      style={{
                        marginTop: "16px",
                        marginBottom: 0,
                        fontSize: "27px",
                        lineHeight: "1.22",
                        fontWeight: 700,
                        letterSpacing: "-0.055em",
                        color: "#2b2826",
                        overflowWrap: "break-word",
                      }}
                    >
                      {post.title}
                    </h2>

                    <p
                      style={{
                        marginTop: "16px",
                        marginBottom: 0,
                        fontSize: "16px",
                        lineHeight: "1.75",
                        color: "#77716b",
                        overflowWrap: "break-word",
                      }}
                    >
                      {post.excerpt}
                    </p>
                  </motion.button>
                ))}
              </div>

              {hasMore && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    marginTop: "34px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount(
                        (current) => current + 3
                      )
                    }
                    style={{
                      display: "inline-flex",
                      minHeight: "52px",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      border: "none",
                      borderRadius: "999px",
                      background: "#bd8060",
                      padding: "15px 26px",
                      fontSize: "15px",
                      fontWeight: 800,
                      color: "#ffffff",
                      cursor: "pointer",
                      boxShadow:
                        "0 18px 40px rgba(174,115,84,0.28)",
                    }}
                  >
                    <Plus size={18} />
                    Показати ще
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPost(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px",
              background: "rgba(43,32,28,0.42)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 35,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 35,
                scale: 0.96,
              }}
              transition={{
                duration: 0.28,
                ease: "easeOut",
              }}
              onClick={(event) =>
                event.stopPropagation()
              }
              style={{
                width: "100%",
                maxWidth: "820px",
                maxHeight: "88vh",
                overflowY: "auto",
                borderRadius: "34px",
                background: "#ffffff",
                boxShadow:
                  "0 30px 100px rgba(0,0,0,0.25)",
              }}
            >
              <div
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "24px 24px 30px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "18px",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "12px",
                        lineHeight: "20px",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.18em",
                        color: "#b47e5d",
                      }}
                    >
                      MARY NAILS
                    </p>

                    <h2
                      style={{
                        marginTop: "14px",
                        marginBottom: 0,
                        fontSize:
                          "clamp(30px, 8vw, 44px)",
                        lineHeight: "1.08",
                        fontWeight: 800,
                        letterSpacing: "-0.06em",
                        color: "#2b2826",
                        overflowWrap: "break-word",
                      }}
                    >
                      {selectedPost.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPost(null)
                    }
                    aria-label="Закрити статтю"
                    style={{
                      display: "flex",
                      width: "46px",
                      height: "46px",
                      flexShrink: 0,
                      alignItems: "center",
                      justifyContent: "center",
                      border: "none",
                      borderRadius: "999px",
                      background: "#f8eee9",
                      color: "#352b27",
                      cursor: "pointer",
                    }}
                  >
                    <X size={22} />
                  </button>
                </div>

                <p
                  style={{
                    marginTop: "22px",
                    marginBottom: 0,
                    fontSize: "17px",
                    lineHeight: "1.75",
                    fontWeight: 600,
                    color: "#817169",
                  }}
                >
                  {selectedPost.excerpt}
                </p>

                <div
                  style={{
                    marginTop: "26px",
                    borderRadius: "28px",
                    background: "#fcf8f5",
                    padding: "24px",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      whiteSpace: "pre-line",
                      fontSize: "16px",
                      lineHeight: "1.9",
                      color: "#5f5954",
                      overflowWrap: "break-word",
                    }}
                  >
                    {selectedPost.content}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}