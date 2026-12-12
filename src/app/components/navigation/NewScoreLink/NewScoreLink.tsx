import { PATHS } from '@/app/paths';
import { ButtonLink } from '@/design-system/components/actions/ButtonLink/ButtonLink';
import { useT } from '@/i18n/useT';

/** Starts another score. In the header of every page. */
export function NewScoreLink({ className }: { className?: string }) {
  const t = useT();
  return (
    <ButtonLink className={className} to={PATHS.import}>
      <span aria-hidden="true">+</span> {t('score.new')}
    </ButtonLink>
  );
}
