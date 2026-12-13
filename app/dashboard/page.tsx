import Link from 'next/link';
import type { Dog, DogInvite, Profile } from '@/lib/types';
import { dogOwners } from '@/lib/types';
import { requireProfile } from '@/lib/auth';
import { getT, getLocale } from '@/lib/i18n-server';
import {
  getDogsForOwner,
  getDogById,
  getDogProgress,
  getWeightLogs,
  getVaccinations,
  getDogInvites,
} from '@/lib/data';
import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import QrButton from '@/components/QrButton';
import ConsultButton from '@/components/ConsultButton';
import HealthPassport from '@/components/health/HealthPassport';
import NutritionDashboard from '@/components/health/NutritionDashboard';
import GraphDashboard from '@/components/health/GraphDashboard';
import SubmitButton from '@/components/SubmitButton';
import ProfilePhotoUploader from '@/components/ProfilePhotoUploader';
import DogAvatar from '@/components/DogAvatar';
import ProgressSummary from '@/components/games/ProgressSummary';
import Legend from '@/components/games/Legend';
import OwnerGameCard from '@/components/games/OwnerGameCard';
import PhotoGallery from '@/components/games/PhotoGallery';
import DeleteDogButton from '@/components/DeleteDogButton';
import UpcomingSessions from '@/components/UpcomingSessions';
import {
  addDog,
  updateDog,
  setMediaConsent,
  createDogInvite,
  revokeDogInvite,
  createReferralCode,
} from './actions';

type Tab = 'info' | 'nutrition' | 'training' | 'manage';
const TABS: Tab[] = ['info', 'nutrition', 'training', 'manage'];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: {
    dog?: string;
    tab?: string;
    mc?: string;
    health?: string;
    food?: string;
    joined?: string;
  };
}) {
  const profile = await requireProfile();
  const dogs = await getDogsForOwner(profile.id);
  const activeDog = dogs.find((d) => d.id === searchParams.dog) ?? dogs[0] ?? null;
  // Training-only dogs focus on games — hide the health & nutrition tabs.
  const trainingOnly = !!activeDog?.training_only;
  const allowedTabs: Tab[] = trainingOnly ? ['training', 'manage'] : TABS;
  const defaultTab: Tab = trainingOnly ? 'training' : 'info';
  const requested = searchParams.tab as Tab;
  const tab: Tab = allowedTabs.includes(requested) ? requested : defaultTab;
  const t = getT();

  return (
    <div className="min-h-dvh pb-24">
      <AppHeader profile={profile} />

      <main className="mx-auto max-w-md px-5 py-6">
        {searchParams.mc === 'ok' && <Banner tone="green">{t('dash.b.mcOk')}</Banner>}
        {searchParams.mc === 'err' && <Banner tone="red">{t('dash.b.mcErr')}</Banner>}
        {searchParams.mc === 'auth' && <Banner tone="amber">{t('dash.b.mcAuth')}</Banner>}
        {searchParams.health === 'ok' && (
          <Banner tone="green">{t('dash.b.healthOk')}</Banner>
        )}
        {searchParams.food === 'ok' && <Banner tone="green">{t('dash.b.foodOk')}</Banner>}
        {searchParams.joined === '1' && (
          <Banner tone="green">{t('dash.b.joined')}</Banner>
        )}

        {dogs.length === 0 ? (
          <>
            <EmptyState />
            <AddDogForm />
          </>
        ) : (
          <>
            {/* quick dog switcher (multi-dog households), keeps the tab */}
            {dogs.length > 1 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {dogs.map((dog) => (
                  <Link
                    key={dog.id}
                    href={`/dashboard?tab=${tab}&dog=${dog.id}`}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                      dog.id === activeDog?.id
                        ? 'border-brand-gold bg-brand-gold/15 text-brand-goldText'
                        : 'border-black/10 text-brand-muted hover:bg-black/5'
                    }`}
                  >
                    <DogAvatar dog={dog} size={24} />
                    {dog.name}
                  </Link>
                ))}
              </div>
            )}

            {activeDog && (
              <TabContent tab={tab} dog={activeDog} profile={profile} />
            )}
          </>
        )}
      </main>

      <BottomNav active={tab} dogId={activeDog?.id} tabs={allowedTabs} />
    </div>
  );
}

async function TabContent({
  tab,
  dog,
  profile,
}: {
  tab: Tab;
  dog: Dog;
  profile: Profile;
}) {
  const ownerId = profile.id;
  const t = getT();

  if (tab === 'nutrition') {
    return <NutritionDashboard dog={dog} />;
  }

  if (tab === 'manage') {
    const [withOwners, invites] = await Promise.all([
      getDogById(dog.id),
      getDogInvites(dog.id),
    ]);
    const owners = withOwners ? dogOwners(withOwners) : [];
    return (
      <ManageDog
        dog={dog}
        owners={owners}
        invites={invites}
        referralCode={profile.referral_code}
      />
    );
  }

  const [{ lessons, photos }, weightLogs, vaccinations] = await Promise.all([
    getDogProgress(dog.id),
    getWeightLogs(dog.id),
    getVaccinations(dog.id),
  ]);

  if (tab === 'training') {
    const lessonList = lessons.map((l) => l.lesson);
    const photosByLesson = new Map<number, typeof photos>();
    const otherPhotos: typeof photos = [];
    for (const p of photos) {
      if (p.lesson_id == null) otherPhotos.push(p);
      else {
        const arr = photosByLesson.get(p.lesson_id) ?? [];
        arr.push(p);
        photosByLesson.set(p.lesson_id, arr);
      }
    }

    const hasProgress = lessons.some(
      (l) => l.taught || l.can_do || l.practiced_count > 0,
    );

    return (
      <div className="space-y-6">
        <h1 className="text-xl font-bold text-brand-cream">
          {t('training.heading')}
          {dog.name}
        </h1>

        <UpcomingSessions dogId={dog.id} />

        {!hasProgress && (
          <section className="rounded-card border border-brand-gold/25 bg-brand-gold/[.06] p-4 text-center">
            <p className="font-medium text-brand-cream">
              {t('dash.consult.title')}
            </p>
            <p className="mt-1 text-sm text-brand-muted">
              {t('dash.consult.sub')}
            </p>
            <div className="mt-4">
              <ConsultButton label={t('dash.consult.label')} />
            </div>
          </section>
        )}

        <ProgressSummary lessons={lessons} />

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-brand-goldText">
            {t('dash.trackHeading')}
          </h2>
          <Legend />
          <div className="mt-3 space-y-3">
            {lessons.map((view) => (
              <OwnerGameCard
                key={view.lesson.id}
                dogId={dog.id}
                view={view}
                photos={photosByLesson.get(view.lesson.id) ?? []}
                ownerId={ownerId}
              />
            ))}
          </div>
        </section>

        {otherPhotos.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-brand-cream">{t('dash.otherMedia')}</h2>
            <PhotoGallery
              photos={otherPhotos}
              lessons={lessonList}
              deletableFor={ownerId}
            />
          </section>
        )}
      </div>
    );
  }

  // default: info (health passport + change tracking)
  return (
    <div className="space-y-6">
      <UpcomingSessions dogId={dog.id} />
      <HealthPassport dog={dog} weightLogs={weightLogs} vaccinations={vaccinations} />
      <GraphDashboard dog={dog} weightLogs={weightLogs} vaccinations={vaccinations} />
      <MediaConsentCard dog={dog} />
    </div>
  );
}

function ManageDog({
  dog,
  owners,
  invites,
  referralCode,
}: {
  dog: Dog;
  owners: { id: string; display_name: string | null }[];
  invites: DogInvite[];
  referralCode: string | null;
}) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://app.dogsanook.com';
  const t = getT();
  const dateLocale = getLocale() === 'en' ? 'en-GB' : 'th-TH';

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-brand-cream">
        {t('manage.heading')}
        {dog.name}
      </h1>

      {/* Referral — per user, not per dog */}
      <section className="dark-card">
        <p className="text-sm font-semibold text-brand-cream">{t('dash.ref.title')}</p>
        <p className="mt-1 text-xs text-brand-muted">
          {t('dash.ref.sub')}
        </p>

        {referralCode ? (
          <div className="mt-3 rounded-xl border border-black/5 bg-brand-bg/50 p-3">
            <p className="break-all text-xs text-brand-goldText">{`${appUrl}/r/${referralCode}`}</p>
            <div className="mt-2">
              <QrButton url={`${appUrl}/r/${referralCode}`} filename="referral" />
            </div>
          </div>
        ) : (
          <form action={createReferralCode} className="mt-3">
            <SubmitButton pendingText={t('misc.creating')}>{t('dash.ref.create')}</SubmitButton>
          </form>
        )}

        <details className="mt-3">
          <summary className="cursor-pointer text-sm text-brand-goldText">
            {t('dash.ref.terms')}
          </summary>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-brand-muted">
            <li>• {t('dash.ref.t1')}<span className="text-brand-cream">10%</span></li>
            <li>• {t('dash.ref.t2')}<span className="text-brand-cream">7%</span></li>
            <li>• {t('dash.ref.t3')}</li>
            <li>• {t('dash.ref.t4a')}<span className="text-brand-cream">{t('dash.ref.t4b')}</span>{t('dash.ref.t4c')}</li>
            <li>• {t('dash.ref.t5')}</li>
          </ul>
        </details>
      </section>

      {/* co-owners (many-to-many) */}
      <section className="dark-card">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-brand-cream">
            {t('dash.owners')} ({owners.length})
          </span>
        </div>
        <ul className="mt-3 space-y-2">
          {owners.map((o) => (
            <li
              key={o.id}
              className="flex items-center gap-3 rounded-xl border border-black/5 bg-brand-bg/50 px-3 py-2.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-teal/20 text-xs text-brand-teal">
                {(o.display_name ?? '?').slice(0, 1)}
              </span>
              <span className="text-sm text-brand-cream">
                {o.display_name ?? t('dash.userFallback')}
              </span>
            </li>
          ))}
        </ul>

        {/* Co-owner invites (link / QR) */}
        <div className="mt-4 border-t border-black/10 pt-4">
          <p className="mb-2 text-sm font-medium text-brand-cream">
            {t('dash.inviteCo')}
          </p>

          {invites.length > 0 ? (
            <div className="space-y-3">
              {invites.map((inv) => {
                const link = `${appUrl}/invite/${inv.token}`;
                return (
                  <div
                    key={inv.token}
                    className="rounded-xl border border-black/5 bg-brand-bg/50 p-3"
                  >
                    <p className="break-all text-xs text-brand-goldText">{link}</p>
                    <p className="mt-1 text-[11px] text-brand-muted">
                      {t('dash.inv.used')} {inv.used_count} {t('dash.inv.times')}
                      {inv.expires_at
                        ? ` · ${t('dash.inv.expires')} ${new Date(inv.expires_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: '2-digit' })}`
                        : ''}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <QrButton url={link} filename={`invite-${dog.name}`} />
                      <form action={revokeDogInvite}>
                        <input type="hidden" name="dogId" value={dog.id} />
                        <input type="hidden" name="token" value={inv.token} />
                        <button
                          type="submit"
                          className="text-xs text-brand-muted hover:text-red-600"
                        >
                          {t('dash.inv.revoke')}
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-brand-muted">
              {t('dash.inv.none')}
            </p>
          )}

          <form action={createDogInvite} className="mt-3">
            <input type="hidden" name="dogId" value={dog.id} />
            <SubmitButton pendingText={t('misc.creating')}>{t('dash.inv.create')}</SubmitButton>
          </form>
        </div>
      </section>

      {dog.notes && (
        <p className="rounded-card border border-black/5 bg-brand-bgSoft px-4 py-3 text-sm text-brand-muted">
          {dog.notes}
        </p>
      )}

      <section className="dark-card space-y-4">
        <form action={updateDog} className="space-y-3">
          <input type="hidden" name="dogId" value={dog.id} />
          <div>
            <label className="label">{t('dog.name')}</label>
            <input name="name" defaultValue={dog.name} required className="input" />
          </div>
          <div>
            <label className="label">{t('dash.field.breed')}</label>
            <input name="breed" defaultValue={dog.breed ?? ''} className="input" list="dog-breeds" />
          </div>
          <div>
            <label className="label">{t('dash.field.notes')}</label>
            <textarea name="notes" defaultValue={dog.notes ?? ''} rows={2} className="input" />
          </div>
          <SubmitButton>{t('dash.field.save')}</SubmitButton>
        </form>

        <div className="space-y-2">
          <label className="label">{t('dash.field.photo')}</label>
          <ProfilePhotoUploader dogId={dog.id} />
        </div>

        <div className="border-t border-black/10 pt-4">
          <p className="mb-2 text-xs text-brand-muted">{t('dash.dangerZone')}</p>
          <DeleteDogButton dogId={dog.id} dogName={dog.name} />
        </div>
      </section>

      <AddDogForm />
    </div>
  );
}

function AddDogForm() {
  const t = getT();
  return (
    <details className="mt-8 dark-card">
      <summary className="cursor-pointer font-medium text-brand-cream">
        {t('dash.addDog')}
      </summary>
      <form action={addDog} className="mt-4 space-y-3">
        <div>
          <label className="label">{t('dog.name')}</label>
          <input name="name" required className="input" placeholder={t('dog.name.ph')} />
        </div>
        <div>
          <label className="label">{t('dog.breed')}</label>
          <input name="breed" className="input" placeholder={t('dog.breed.ph')} list="dog-breeds" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">{t('dog.sex')}</label>
            <select name="sex" defaultValue="" className="input">
              <option value="">{t('dog.sex.unset')}</option>
              <option value="male">{t('dog.sex.male')}</option>
              <option value="female">{t('dog.sex.female')}</option>
            </select>
          </div>
          <div>
            <label className="label">{t('dog.birthdate')}</label>
            <input type="date" name="birthdate" className="input" />
          </div>
        </div>
        <div>
          <label className="label">{t('dog.weightCalc')}</label>
          <input
            name="weight_kg"
            type="number"
            step="0.1"
            min="0"
            className="input"
            placeholder="12.4"
          />
        </div>
        <div>
          <label className="label">{t('dog.photoOptional')}</label>
          <input
            type="file"
            name="photo"
            accept="image/*"
            className="block w-full text-sm text-brand-muted file:mr-3 file:rounded-full file:border-0 file:bg-brand-gold file:px-4 file:py-2 file:font-semibold file:text-brand-ink"
          />
        </div>
        <SubmitButton pendingText={t('dash.addDog.pending')}>
          {t('dash.addDog.submit')}
        </SubmitButton>
      </form>
    </details>
  );
}

function Banner({
  tone,
  children,
}: {
  tone: 'green' | 'red' | 'amber';
  children: React.ReactNode;
}) {
  const cls = {
    green: 'border-brand-green/25 bg-brand-green/10 text-brand-green',
    red: 'border-red-500/30 bg-red-500/10 text-red-700',
    amber: 'border-amber-500/30 bg-amber-500/10 text-amber-700',
  }[tone];
  return <p className={`mb-4 rounded-xl border px-4 py-2.5 text-sm ${cls}`}>{children}</p>;
}

function MediaConsentCard({ dog }: { dog: Dog }) {
  if (dog.media_consent) return null;
  const t = getT();
  return (
    <section className="dark-card">
      <p className="font-medium text-brand-cream">{t('dash.mc.title')}</p>
      <p className="mt-1 leading-relaxed text-sm text-brand-muted">
        {t('dash.mc.body1')}{dog.name}{t('dash.mc.body2')}
      </p>
      <form action={setMediaConsent} className="mt-3">
        <input type="hidden" name="dogId" value={dog.id} />
        <input type="hidden" name="consent" value="true" />
        <SubmitButton pendingText={t('misc.saving')}>{t('dash.mc.allow')}</SubmitButton>
      </form>
    </section>
  );
}

function EmptyState() {
  const t = getT();
  return (
    <div className="dark-card text-center">
      <div className="text-5xl">🐾</div>
      <h1 className="mt-4 text-xl font-bold text-brand-cream">{t('dash.empty.title')}</h1>
      <p className="mt-2 text-sm text-brand-muted">{t('dash.empty.sub')}</p>
    </div>
  );
}
