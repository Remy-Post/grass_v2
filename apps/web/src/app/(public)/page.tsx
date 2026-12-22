import { QuoteSection } from '@/components/contact/QuoteSection';
import { BeforeAfterSection } from '@/components/home/BeforeAfterSection';
import { ServiceLanes } from '@/components/home/ServiceLanes';
import { SpringSpots } from '@/components/home/SpringSpots';
import { TrustStrip } from '@/components/home/TrustStrip';
import { FaqSection } from '@/components/shared/FaqSection';
import { OwnerSection } from '@/components/shared/OwnerSection';
import { QuoteSteps } from '@/components/shared/QuoteSteps';
import { Tour } from '@/components/tour/Tour';
import { localBusiness } from '@/lib/local-business';
import { buildMetadata } from '@/lib/metadata';
import { isSpringSignUpSeason } from '@/lib/season';
import { getSiteContent } from '@/lib/site-content';

export const metadata = buildMetadata('home');

export default async function HomePage() {
  const content = await getSiteContent();
  const [transformation] = content.transformations;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness(content)).replace(/</g, '\\u003c') }}
      />
      <Tour {...content} />
      <TrustStrip badges={content.settings.trustBadges} />
      <ServiceLanes services={content.services} />
      {transformation ? <BeforeAfterSection data={transformation.data} /> : null}
      <QuoteSteps steps={content.processSteps} />
      <OwnerSection benefits={content.benefits} />
      {isSpringSignUpSeason() ? <SpringSpots /> : null}
      <FaqSection faqs={content.faqs} />
      <QuoteSection {...content} />
    </>
  );
}
