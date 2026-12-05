import Link from 'next/link';
import { notFound } from 'next/navigation';
import Logo from '@/components/Logo';
import LineIcon from '@/components/LineIcon';
import Markdown from '@/components/Markdown';
import { getCurrentProfile } from '@/lib/auth';
import { getCampaignBySlug, getMyClaim, countClaims } from '@/lib/data';
import { getT } from '@/lib/i18n-server';
import { claimVoucher } from './actions';

// Always render the live campaign (never a cached copy).
export const dynamic = 'force-dynamic';

export default async function ClaimPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { full?: string };
}) {
  const campaign = await getCampaignBySlug(params.slug);
  if (!campaign) notFound();

  const t = getT();
  const profile = await getCurrentProfile();
  const claim = profile ? await getMyClaim(campaign.id, profile.id) : null;
  const count = await countClaims(campaign.id);
  const isFull =
    campaign.max_claims != null && count >= campaign.max_claims && !claim;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col px-6 py-10">
      <div className="text-center">
        <Logo size={72} className="mx-auto" />
        <h1 className="mt-6 text-2xl font-bold text-brand-cream">
          {campaign.name}
        </h1>
        {campaign.partner && (
          <p className="mt-1 text-sm text-brand-goldText">
            {t('claim.partner')} {campaign.partner}
          </p>
        )}
      </div>

      {campaign.description && (
        <div className="mt-5 rounded-card border border-black/5 bg-brand-bgSoft px-5 py-4">
          <Markdown>{campaign.description}</Markdown>
        </div>
      )}

      <div className="mt-8">
        {!campaign.active ? (
          <StateCard emoji="🙏" title={t('claim.closed.title')}>
            {t('claim.closed.body')}
          </StateCard>
        ) : claim ? (
          <ClaimSuccess code={claim.code} />
        ) : isFull ? (
          <StateCard emoji="🎫" title={t('claim.full.title')}>
            {t('claim.full.body')}
          </StateCard>
        ) : !profile ? (
          <LoginGate slug={campaign.slug} />
        ) : (
          <ClaimForm slug={campaign.slug} />
        )}
      </div>

      <footer className="mt-auto pt-10 text-center text-xs text-brand-muted/60">
        {t('landing.footer')}
      </footer>
    </main>
  );
}

function StateCard({
  emoji,
  title,
  children,
}: {
  emoji: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="dark-card text-center">
      <div className="text-5xl">{emoji}</div>
      <h2 className="mt-4 text-lg font-bold text-brand-cream">{title}</h2>
      <p className="mt-2 text-sm text-brand-muted">{children}</p>
    </div>
  );
}

function LoginGate({ slug }: { slug: string }) {
  const t = getT();
  return (
    <div className="dark-card text-center">
      <p className="text-brand-cream">
        {t('claim.login.body')}
      </p>
      <p className="mt-1 text-xs text-brand-muted">
        {t('claim.login.sub')}
      </p>
      <Link
        href={`/auth/line/login?next=/claim/${slug}`}
        className="btn-gold mt-5 w-full"
      >
        <LineIcon />
        {t('claim.login.cta')}
      </Link>
    </div>
  );
}

function ClaimForm({ slug }: { slug: string }) {
  const t = getT();
  return (
    <form action={claimVoucher} className="dark-card space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <p className="text-sm text-brand-muted">
        {t('claim.form.intro')}
      </p>
      <div>
        <label className="label">{t('claim.form.name')}</label>
        <input name="dogName" required className="input" placeholder={t('dog.name.ph')} />
      </div>
      <div>
        <label className="label">{t('claim.form.breed')}</label>
        <input name="breed" className="input" placeholder={t('dog.breed.ph')} list="dog-breeds" />
      </div>
      <div>
        <label className="label">{t('claim.form.phone')}</label>
        <input
          name="phone"
          inputMode="tel"
          className="input"
          placeholder={t('claim.form.phone.ph')}
        />
        <p className="mt-1 text-xs text-brand-muted">
          {t('claim.form.phone.hint')}
        </p>
      </div>
      <div>
        <label className="label">
          {t('claim.form.love')}
        </label>
        <textarea
          name="notes"
          rows={2}
          className="input"
          placeholder={t('claim.form.love.ph')}
        />
      </div>
      <button type="submit" className="btn-gold w-full">
        {t('claim.form.submit')}
      </button>
    </form>
  );
}

function ClaimSuccess({ code }: { code: string }) {
  const t = getT();
  return (
    <div className="dark-card text-center">
      <div className="text-5xl">🎉</div>
      <h2 className="mt-4 text-lg font-bold text-brand-cream">
        {t('claim.success.title')}
      </h2>
      <p className="mt-2 text-sm text-brand-muted">
        {t('claim.success.body')}
      </p>
      <div className="mt-4 rounded-card border border-brand-gold/40 bg-brand-gold/10 px-4 py-4">
        <p className="text-xs text-brand-muted">{t('claim.success.ref')}</p>
        <p className="mt-1 text-2xl font-bold tracking-widest text-brand-goldText">
          {code}
        </p>
      </div>
      <p className="mt-4 text-xs text-brand-muted">
        {t('claim.success.pending')}
      </p>
    </div>
  );
}
