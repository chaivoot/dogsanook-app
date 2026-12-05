import Logo from '@/components/Logo';
import SignOutButton from '@/components/SignOutButton';
import { getT } from '@/lib/i18n-server';

export default function BlockedPage() {
  const t = getT();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <Logo size={72} className="mx-auto" />

      <div className="mt-8 text-6xl">🚫</div>

      <h1 className="mt-6 text-2xl font-bold text-brand-cream">
        {t('blocked.title')}
      </h1>
      <p className="mt-3 leading-relaxed text-brand-muted">
        {t('blocked.body')}
      </p>

      <div className="mt-8">
        <SignOutButton />
      </div>
    </main>
  );
}
