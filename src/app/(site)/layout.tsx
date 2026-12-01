import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import NewsletterBand from "@/components/site/Newsletter";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <NewsletterBand title={s.newsletterTitle} text={s.newsletterText} />
      <Footer />
    </>
  );
}
