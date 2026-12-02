import { Hero } from '../sections/Hero';
import { WhoWeAre } from '../sections/WhoWeAre';
import { WhyCranes } from '../sections/WhyCranes';
import { SignUp } from '../sections/SignUp';
import { QuickPick } from '../sections/QuickPick';
import { ImpactBand } from '../sections/ImpactBand';
import { FlagCarousel } from '../sections/FlagCarousel';
import { PartnerCarousel } from '../sections/PartnerCarousel';

export default function Home() {
  return (
    <>
      <Hero />
      <ImpactBand />
      <FlagCarousel />
      <WhoWeAre />
      <PartnerCarousel />
      <WhyCranes />
      <SignUp />
      <QuickPick />
    </>
  );
}
