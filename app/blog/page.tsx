import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BlogSection from "@/components/blog/BlogSection";

export default function BlogPage() {
  return (
    <>
      <Header />

      <main className="relative min-h-screen overflow-hidden bg-[#fcf8f5]">
        <div className="pointer-events-none absolute -left-40 top-20 h-[400px] w-[400px] rounded-full bg-[#eedbd1]/65 blur-[110px]" />

        <div className="pointer-events-none absolute -right-40 top-[620px] h-[430px] w-[430px] rounded-full bg-[#e6c9bb]/40 blur-[120px]" />

        <div className="relative z-10 mx-auto w-full max-w-[980px] px-[10px] pb-24 pt-32">
          <section className="w-full rounded-[34px] border border-[#c99b7a]/18 bg-white/90 px-[30px] py-[30px] shadow-[0_22px_60px_rgba(83,55,42,0.09)] backdrop-blur-xl">
            <p className="m-0 text-[12px] font-extrabold uppercase leading-5 tracking-[0.18em] text-[#b47e5d]">
              MARY NAILS
            </p>

            <h1 className="mb-0 mt-4 text-[clamp(46px,10vw,72px)] font-extrabold leading-[0.96] tracking-[-0.065em] text-[#352b27]">
              Корисні статті
            </h1>

            <p className="mb-0 mt-4 max-w-[650px] text-[17px] font-semibold leading-[1.75] text-[#817169]">
              Поради про догляд за нігтями, покриття, манікюр, педикюр
              та збереження красивого результату.
            </p>
          </section>

          <div className="mt-6">
            <BlogSection />
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}