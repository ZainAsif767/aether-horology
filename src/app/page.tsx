import { WatchSchema } from './seo';
import Navigation from '@/components/Navigation';
import Hero from '@/components/hero/Hero';
import Architecture from '@/components/architecture/Architecture';
import Simulator from '@/components/simulator/Simulator';
import Materials from '@/components/materials/Materials';
import Configure from '@/components/configure/Configure';
import Footer from '@/components/Footer';

export default function Page() {
  return (
    <>
      <WatchSchema />
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Architecture />
        <Simulator />
        <Materials />
        <Configure />
      </main>
      <Footer />
    </>
  );
}
