import { QuoteSection } from '@/components/contact/QuoteSection';
import { BeforeAfterSection } from '@/components/home/BeforeAfterSection';
import { ServiceLanes } from '@/components/home/ServiceLanes';
import { SpringSpots } from '@/components/home/SpringSpots';
import { TrustStrip } from '@/components/home/TrustStrip';
import { FaqSection } from '@/components/shared/FaqSection';
import { OwnerSection } from '@/components/shared/OwnerSection';
import { QuoteSteps } from '@/components/shared/QuoteSteps';
import { Shell } from '@/components/shared/Shell';
import { Tour } from '@/components/tour/Tour';
import { localBusiness } from '@/lib/local-business';
import { publicPage, type LangProps } from '@/lib/public-page';
import { isSpringSignUpSeason } from '@/lib/season';

const { generateMetadata, siteFor } = publicPage('/', 'home');
export { generateMetadata };

export default async function HomePage(props: LangProps) {
  const site = await siteFor(props);
  const [transformation] = site.transformations;
  return (
    <Shell site={site} path="/">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusiness(site)).replace(/</g, '\\u003c'),
        }}
      />
      <Tour {...site} />
      <TrustStrip badges={site.settings.trustBadges} />
      <ServiceLanes {...site} />
      {transformation ? <BeforeAfterSection data={transformation.data} t={site.t} /> : null}
      <QuoteSteps steps={site.processSteps} title={site.t.steps.title} />
      <OwnerSection {...site} />
      {isSpringSignUpSeason() ? <SpringSpots t={site.t} /> : null}
      <FaqSection {...site} />
      <QuoteSection {...site} />
    </Shell>
  );
}
