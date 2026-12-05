import Link from 'next/link';
import Logo from '@/components/Logo';
import SignOutButton from '@/components/SignOutButton';
import LangSwitch from '@/components/LangSwitch';
import type { Profile } from '@/lib/types';
import { isStaff } from '@/lib/auth';
import { getT } from '@/lib/i18n-server';

export default function AppHeader({ profile }: { profile: Profile }) {
  const t = getT();
  return (
    <header className="sticky top-0 z-10 border-b border-black/5 bg-brand-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-5 py-3">
        <Link href="/dashboard">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <LangSwitch />
          {isStaff(profile) && (
            <Link
              href="/admin"
              className="rounded-full bg-brand-green/20 px-3 py-1 text-xs font-medium text-brand-green hover:bg-brand-green/30"
            >
              {t('common.admin')}
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
