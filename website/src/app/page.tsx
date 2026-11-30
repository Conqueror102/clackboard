import { Faq } from "@/components/Faq";
import { FinalCta } from "@/components/FinalCta";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { PlatformStrip } from "@/components/PlatformStrip";
import { StarButton } from "@/components/StarButton";
import { Switches } from "@/components/Switches";

export default function Home() {
  return (
    <>
      <Header star={<StarButton />} />
      <main className="flex-1">
        <Hero />
        <PlatformStrip />
        <Features />
        <Switches />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
