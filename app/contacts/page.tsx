import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ContactsSection from "@/components/contacts/ContactsSection";

export default function ContactsPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-hidden bg-[#fcf8f5]">
        <ContactsSection />
      </main>

      <Footer />
    </>
  );
}