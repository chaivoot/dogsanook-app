import Logo from '@/components/Logo';
import SignOutButton from '@/components/SignOutButton';
import { getCurrentProfile } from '@/lib/auth';
import { getT } from '@/lib/i18n-server';

export default async function PendingPage() {
  const profile = await getCurrentProfile();
  const t = getT();

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <Logo size={72} className="mx-auto" />

      <div className="mt-8 text-6xl">⏳</div>

      <h1 className="mt-6 text-2xl font-bold text-brand-cream">{t('pending.title')}</h1>
      <p className="mt-3 leading-relaxed text-brand-muted">
        {t('pending.hi')}{profile?.display_name ? `${t('pending.hiName.pre')}${profile.display_name}` : ''} 👋
        <br />
        {t('pending.body')}
      </p>

      <div className="mt-8 w-full rounded-card border border-black/5 bg-brand-bgSoft p-5 text-left text-sm text-brand-muted">
        <p className="font-medium text-brand-cream">{t('pending.whileTitle')}</p>
        <p className="mt-1 leading-relaxed">
          {t('pending.whileBody')}
        </p>
      </div>

      <div className="mt-8">
        <SignOutButton />
      </div>
    </main>
  );
}
