import { AllInOne } from '@/components/home/AllInOne';
import { HomeHero } from '@/components/home/HomeHero';
import { Recommended } from '@/components/home/Recommended';
import { SocialFeed } from '@/components/home/SocialFeed';
import { Stories } from '@/components/home/Stories';
import { Testimonials } from '@/components/home/Testimonials';
import { TopDestinations } from '@/components/home/TopDestinations';

/** Home: hero + tabbed search, destinations, recommendations, services + figures, stories, testimonials, social posts. */
export default function HomePage() {
  return (
    <main id="main" className="overflow-x-hidden w-full max-w-full pb-20 md:pb-28">
      <HomeHero />
      <TopDestinations />
      <Recommended />
      <AllInOne />
      <Stories />
      <Testimonials />
      <SocialFeed />
    </main>
  );
}
