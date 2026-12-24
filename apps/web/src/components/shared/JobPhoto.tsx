import { cn } from '@/lib/cn';
import type { Site } from '@/lib/site-content';
import { Photo } from './Photo';

type Props = {
  job: Site['services'][number]['data'];
  sizes: string;
  className?: string;
};

/**
 * A job at a glance, for inside a link: the yard before on the left, after on the right. Under the mouse the
 * rest of the yard gets done too. `data-photo` lets it turn into the photo on the job's page (page-motion.ts).
 */
export function JobPhoto({ job, sizes, className }: Props) {
  if (!job.afterImageSrc) return null;
  return (
    <div
      data-photo=""
      className={cn('job-photo relative overflow-hidden bg-surface-alt', className)}
    >
      <Photo src={job.afterImageSrc} alt="" sizes={sizes} />
      {job.beforeImageSrc ? (
        <div className="job-photo-before absolute inset-0">
          <Photo src={job.beforeImageSrc} alt="" sizes={sizes} />
        </div>
      ) : null}
    </div>
  );
}
