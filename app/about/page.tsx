import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AboutSection from "@/components/about/AboutSection";

export default function AboutPage() {
  return (
    <>
      <Header />

      <main className="relative min-h-screen overflow-hidden bg-[#fcf8f5]">
        <div className="pointer-events-none absolute -left-40 top-20 h-[400px] w-[400px] rounded-full bg-[#eedbd1]/65 blur-[110px]" />

        <div className="pointer-events-none absolute -right-40 top-[620px] h-[430px] w-[430px] rounded-full bg-[#e6c9bb]/40 blur-[120px]" />

        <div className="relative z-10">
          <AboutSection />
        </div>
      </main>

      <Footer />
    </>
  );
}