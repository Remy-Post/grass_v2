import { ServiceLanes } from '@/components/home/ServiceLanes';
import { Signposts } from '@/components/home/Signposts';
import { SpringSpots } from '@/components/home/SpringSpots';
import { TrustStrip } from '@/components/home/TrustStrip';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { Shell } from '@/components/shared/Shell';
import { StructuredData } from '@/components/shared/StructuredData';
import { Tour } from '@/components/tour/Tour';
import { localBusiness } from '@/lib/local-business';
import { seoWords } from '@/lib/metadata';
import { publicPage, type LangProps } from '@/lib/public-page';
import { isSpringSignUpSeason } from '@/lib/season';

const { generateMetadata, siteFor } = publicPage('/', (lang) => seoWords('home', lang));
export { generateMetadata };

/** Shows the work, then points to the page that has the answer. */
export default async function HomePage(props: LangProps) {
  const site = await siteFor(props);
  return (
    <Shell site={site} path="/">
      <StructuredData data={localBusiness(site)} />
      <Tour {...site} />
      <TrustStrip badges={site.settings.trustBadges} />
      <ServiceLanes {...site} />
      <Signposts {...site} />
      {isSpringSignUpSeason() ? <SpringSpots {...site} /> : null}
      <QuoteBand {...site} />
    </Shell>
  );
}
