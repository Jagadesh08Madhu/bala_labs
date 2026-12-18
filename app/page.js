import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import Apply from "@/components/sections/Apply";
import Audience from "@/components/sections/Audience";
import FAQ from "@/components/sections/FAQ";
import Hero from "@/components/sections/Hero";
import Journey from "@/components/sections/Journey";
import Mentorship from "@/components/sections/Mentorship";
import Pricing from "@/components/sections/Pricing";
import Testimonials from "@/components/sections/Testimonials";
import WhyBalaLabs from "@/components/sections/WhyBalaLabs";
import { client } from "@/lib/sanity/client";
import { heroQuery, testimonialsQuery, faqQuery, audienceQuery, applyQuery } from "@/lib/sanity/queries";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [heroData, testimonialsData, faqData, audienceData, applyData] =
    await Promise.all([
      client.fetch(heroQuery),
      client.fetch(testimonialsQuery),
      client.fetch(faqQuery),
      client.fetch(audienceQuery),
      client.fetch(applyQuery)
    ]);

  return (
    <main>
      <Navbar />
      <Hero data={heroData} />
      <Audience data={audienceData} />
      <Testimonials data={testimonialsData} />
      <Journey />
      <Mentorship />
      <WhyBalaLabs />
      <Pricing />
      <FAQ data={faqData} />
      <Apply data={applyData} />
      <Footer />
    </main>
  );
}
