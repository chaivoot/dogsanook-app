import { getT } from '@/lib/i18n-server';

export default function SignOutButton({
  className = '',
}: {
  className?: string;
}) {
  const t = getT();
  return (
    <form action="/auth/signout" method="post">
      <button type="submit" className={`btn-ghost ${className}`}>
        {t('common.signOut')}
      </button>
    </form>
  );
}
