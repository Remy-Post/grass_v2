import type { SiteSettings } from '@lawnguy/brand';
import { Container } from '@/components/shared/Container';
import { Icon } from '@/components/shared/Icon';

export function TrustStrip({ badges }: { badges: SiteSettings['trustBadges'] }) {
  return (
    <div className="border-b border-line bg-surface">
      <Container as="ul" className="grid gap-x-6 gap-y-3 py-6 sm:grid-cols-2 lg:grid-cols-5">
        {badges.map(({ icon, label }) => (
          <li key={label} className="flex items-center gap-3 font-medium leading-snug">
            <Icon name={icon} size={22} className="shrink-0 text-brand" />
            {label}
          </li>
        ))}
      </Container>
    </div>
  );
}
