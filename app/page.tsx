import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import HeroSection from "@/components/home/HeroSection";
import HowItWorks from "@/components/home/HowItWorks";
import SpecialtiesSection from "@/components/home/SpecialtiesSection";
import FeaturedDoctors from "@/components/home/FeaturedDoctors";
import ChatbotShowcaseSection from "@/components/home/ChatbotShowcaseSection";
import WhyYRP from "@/components/home/WhyYRP";
import Testimonials from "@/components/home/Testimonials";
import HomePhysioCTA from "@/components/home/HomePhysioCTA";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <HowItWorks />
        <SpecialtiesSection />
        <FeaturedDoctors />
        <ChatbotShowcaseSection />
        <WhyYRP />
        <Testimonials />
        <HomePhysioCTA />
      </main>
      <Footer />
    </>
  );
}
