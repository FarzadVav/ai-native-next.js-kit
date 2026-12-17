import HeroSection from "@/features/home/widgets/hero-section";
import BuyStarsSection from "@/features/home/widgets/buy-stars-section";
import FeaturesSection from "@/features/home/widgets/features-section";
import ReviewsSection from "@/features/home/widgets/reviews-section";
import FaqSection from "@/features/home/widgets/faq-section";
import ArticlesSection from "@/features/home/widgets/articles-section";
import FooterSection from "@/features/home/widgets/footer-section";
import PageWrapper from "@/shared/ui/page-wrapper";

function HomePage() {
  return (
    <>
      <PageWrapper withHeaderHeight>
        <HeroSection />
        <BuyStarsSection />
        <FeaturesSection />
        <ReviewsSection />
        <FaqSection />
        <ArticlesSection />
      </PageWrapper>
      <FooterSection />
    </>
  );
}

export default HomePage;
