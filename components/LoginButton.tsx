import Link from 'next/link';
import LineIcon from '@/components/LineIcon';
import { getT } from '@/lib/i18n-server';

/**
 * Kicks off LINE login. We handle the OAuth flow ourselves in
 * /auth/line/login, so this is just a link — no client JS needed.
 */
export default function LoginButton() {
  const t = getT();
  return (
    <Link href="/auth/line/login" className="btn-gold w-full text-base">
      <LineIcon />
      {t('common.loginLine')}
    </Link>
  );
}
