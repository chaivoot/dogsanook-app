import Link from 'next/link';
import { requireProfile, isStaff } from '@/lib/auth';
import {
  getAllProfiles,
  getAllDogs,
  getDogProgress,
  getLessons,
  getCampaignsWithCounts,
  getClaims,
  getUpcomingVaccinations,
  getReferrals,
  getTrainers,
  getTrainerBookings,
  getLineSettings,
  getLineThreads,
  getLineMessages,
} from '@/lib/data';
import { dogOwners } from '@/lib/types';
import type { BookingWithRefs, LineSettings, LineThread, LineMessage } from '@/lib/types';
import { listEvents, googleConfigured, type BusyEvent } from '@/lib/google';
import { lineMessagingConfigured } from '@/lib/line-messaging';
import { anthropicConfigured } from '@/lib/claude';
import { buildMonthGrid, bangkokMonth, bangkokToday } from '@/lib/time';
import { getT } from '@/lib/i18n-server';
import ScheduleManager from '@/components/admin/ScheduleManager';
import LineChatManager from '@/components/admin/LineChatManager';
import AppHeader from '@/components/AppHeader';
import SubmitButton from '@/components/SubmitButton';
import ResetForm from '@/components/ResetForm';
import MarkdownEditor from '@/components/MarkdownEditor';
import QrButton from '@/components/QrButton';
import MediaUploader from '@/components/MediaUploader';
import DogAvatar from '@/components/DogAvatar';
import UserRow from '@/components/admin/UserRow';
import DogRow from '@/components/admin/DogRow';
import AdminGameCard from '@/components/games/AdminGameCard';
import {
  createDog,
  deleteSessionPhoto,
  updateLessonContent,
  createCampaign,
  updateCampaign,
  toggleCampaign,
  setClaimStatus,
  createReferralReward,
} from './actions';
import { redirect } from 'next/navigation';

type Tab =
  | 'users'
  | 'dogs'
  | 'schedule'
  | 'line'
  | 'guides'
  | 'vouchers'
  | 'referrals'
  | 'progress';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: {
    tab?: Tab;
    dog?: string;
    saved?: string;
    trainer?: string;
    gc?: string;
    booked?: string;
    bookerr?: string;
    month?: string;
    day?: string;
    lt?: string;
  };
}) {
  const profile = await requireProfile();
  if (!isStaff(profile)) redirect('/dashboard');

  const t = getT();
  const tab: Tab = searchParams.tab ?? 'users';
  const saved = searchParams.saved === '1';
  const booked = searchParams.booked === '1';
  const [profiles, dogs, upcomingVaccines] = await Promise.all([
    getAllProfiles(),
    getAllDogs(),
    getUpcomingVaccinations(31),
  ]);
  const owners = profiles.filter((p) => p.status !== 'blocked');

  // Schedule tab data (fetched only when that tab is open).
  let schedule: {
    trainers: Awaited<ReturnType<typeof getTrainers>>;
    selected: Awaited<ReturnType<typeof getTrainers>>[number] | null;
    bookings: BookingWithRefs[];
    googleEvents: BusyEvent[];
    month: string;
    selectedDay: string;
    today: string;
  } | null = null;
  if (tab === 'schedule') {
    const trainers = await getTrainers();
    const selected =
      trainers.find((x) => x.id === searchParams.trainer) ?? trainers[0] ?? null;
    const month =
      searchParams.month && /^\d{4}-\d{2}$/.test(searchParams.month)
        ? searchParams.month
        : bangkokMonth();
    const today = bangkokToday();
    const dayValid =
      !!searchParams.day &&
      /^\d{4}-\d{2}-\d{2}$/.test(searchParams.day) &&
      searchParams.day.startsWith(month);
    const selectedDay = dayValid
      ? searchParams.day!
      : today.startsWith(month)
        ? today
        : `${month}-01`;
    const grid = buildMonthGrid(month);
    let bookings: BookingWithRefs[] = [];
    let googleEvents: BusyEvent[] = [];
    if (selected) {
      bookings = await getTrainerBookings(selected.id, grid.startIso, grid.endIso);
      if (selected.settings?.google_refresh_token && googleConfigured()) {
        const evs = await listEvents(selected.settings, grid.startIso, grid.endIso);
        const ours = new Set(
          bookings.map((b) => b.google_event_id).filter(Boolean) as string[],
        );
        googleEvents = evs.filter((e) => !ours.has(e.id));
      }
    }
    schedule = { trainers, selected, bookings, googleEvents, month, selectedDay, today };
  }
  const dogChoices = [...dogs]
    .sort((a, b) => Number(b.active_training) - Number(a.active_training))
    .map((d) => ({ id: d.id, name: d.name }));

  // LINE chat tab data (fetched only when that tab is open).
  let lineChat: {
    settings: LineSettings | null;
    threads: LineThread[];
    selected: LineThread | null;
    messages: LineMessage[];
  } | null = null;
  if (tab === 'line') {
    const [settings, threads] = await Promise.all([
      getLineSettings(),
      getLineThreads(50),
    ]);
    const selected = threads.find((x) => x.line_user_id === searchParams.lt) ?? null;
    const messages = selected ? await getLineMessages(selected.line_user_id) : [];
    lineChat = { settings, threads, selected, messages };
  }

  return (
    <div className="min-h-dvh">
      <AppHeader profile={profile} />

      <main className="mx-auto max-w-2xl px-5 py-6">
        <h1 className="mb-4 text-2xl font-bold text-brand-cream">{t('admin.title')}</h1>

        <AdminOverview
          dogCount={dogs.length}
          userCount={profiles.length}
          upcoming={upcomingVaccines}
        />

        {saved && (
          <p className="mb-4 rounded-xl border border-brand-green/25 bg-brand-green/10 px-4 py-2.5 text-sm text-brand-green">
            ✓ {t('admin.saved')}
          </p>
        )}
        {booked && (
          <p className="mb-4 rounded-xl border border-brand-green/25 bg-brand-green/10 px-4 py-2.5 text-sm text-brand-green">
            ✓ {t('sched.booked')}
          </p>
        )}
        {searchParams.bookerr === '1' && (
          <p className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-700">
            {t('sched.bookErr')}
          </p>
        )}

        {/* Tabs */}
        <nav className="mb-6 flex flex-wrap gap-2">
          <TabLink tab="users" current={tab} label={t('admin.tabUsers')} />
          <TabLink tab="dogs" current={tab} label={t('admin.tabDogs')} />
          <TabLink tab="schedule" current={tab} label={t('sched.tab')} />
          <TabLink tab="line" current={tab} label={t('chat.tab')} />
          <TabLink tab="guides" current={tab} label={t('admin.tabGuides')} />
          <TabLink tab="vouchers" current={tab} label="Voucher" />
          <TabLink tab="referrals" current={tab} label={t('admin.tabReferrals')} />
        </nav>

        {tab === 'users' && (
          <section className="space-y-3">
            {profiles.length === 0 ? (
              <p className="text-sm text-brand-muted">{t('admin.noUsers')}</p>
            ) : (
              profiles.map((p) => (
                <UserRow key={p.id} profile={p} isSelf={p.id === profile.id} />
              ))
            )}
          </section>
        )}

        {tab === 'dogs' && (
          <section className="space-y-4">
            {/* Create dog */}
            <details className="dark-card">
              <summary className="cursor-pointer font-medium text-brand-cream">
                + {t('admin.addDog')}
              </summary>
              <ResetForm action={createDog} className="mt-4 space-y-3">
                <div>
                  <label className="label">{t('admin.dogNameLabel')}</label>
                  <input name="name" required className="input" />
                </div>
                <div>
                  <label className="label">{t('admin.breedLabel')}</label>
                  <input name="breed" className="input" placeholder={t('admin.breedPlaceholder')} list="dog-breeds" />
                </div>
                <div>
                  <label className="label">{t('admin.ownerLabel')}</label>
                  <select name="ownerId" className="input" defaultValue="">
                    <option value="">{t('admin.noOwnerOption')}</option>
                    {owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.display_name || o.id.slice(0, 8)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{t('admin.dogPhotoOptionalLabel')}</label>
                  <input
                    type="file"
                    name="photo"
                    accept="image/*"
                    className="block w-full text-sm text-brand-muted file:mr-3 file:rounded-full file:border-0 file:bg-brand-gold file:px-4 file:py-2 file:font-semibold file:text-brand-ink"
                  />
                </div>
                <label className="flex items-center gap-2 rounded-xl border border-black/10 bg-brand-bg/50 px-3 py-2.5">
                  <input type="checkbox" name="active_training" className="mt-0.5" defaultChecked />
                  <span className="text-sm text-brand-cream">
                    {t('admin.activeTrainingLabel')}
                  </span>
                </label>
                <label className="flex items-start gap-2 rounded-xl border border-black/10 bg-brand-bg/50 px-3 py-2.5">
                  <input type="checkbox" name="training_only" className="mt-0.5" />
                  <span className="text-sm text-brand-cream">
                    {t('admin.trainingOnlyLabel')}
                    <span className="block text-xs text-brand-muted">
                      {t('admin.trainingOnlyHint')}
                    </span>
                  </span>
                </label>
                <SubmitButton pendingText={t('admin.addingPending')}>{t('admin.addDogSubmit')}</SubmitButton>
              </ResetForm>
            </details>

            {dogs.length === 0 ? (
              <p className="text-sm text-brand-muted">{t('admin.noDogs')}</p>
            ) : (
              [...dogs]
                .sort((a, b) => Number(b.active_training) - Number(a.active_training))
                .map((dog) => <DogRow key={dog.id} dog={dog} owners={owners} />)
            )}
          </section>
        )}

        {tab === 'schedule' && schedule && (
          <ScheduleManager
            trainers={schedule.trainers}
            selected={schedule.selected}
            isSelf={schedule.selected?.id === profile.id}
            googleReady={googleConfigured()}
            dogs={dogChoices}
            bookings={schedule.bookings}
            googleEvents={schedule.googleEvents}
            month={schedule.month}
            selectedDay={schedule.selectedDay}
            today={schedule.today}
            gc={searchParams.gc}
          />
        )}

        {tab === 'line' && lineChat && (
          <LineChatManager
            settings={lineChat.settings}
            threads={lineChat.threads}
            selected={lineChat.selected}
            messages={lineChat.messages}
            configured={lineMessagingConfigured() && anthropicConfigured()}
            base="/admin?tab=line"
          />
        )}

        {tab === 'guides' && <GuidesEditor />}

        {tab === 'vouchers' && <VoucherManager />}

        {tab === 'referrals' && <ReferralsManager />}

        {tab === 'progress' && searchParams.dog && (
          <ProgressManager dogId={searchParams.dog} />
        )}
      </main>
    </div>
  );
}

function TabLink({
  tab,
  current,
  label,
  badge,
}: {
  tab: Tab;
  current: Tab;
  label: string;
  badge?: number;
}) {
  const active = tab === current;
  return (
    <Link
      href={`/admin?tab=${tab}`}
      className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? 'bg-brand-gold text-brand-ink'
          : 'border border-black/10 text-brand-muted hover:bg-black/5'
      }`}
    >
      {label}
      {badge ? (
        <span className="rounded-full bg-red-500 px-1.5 text-xs text-white">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

function AdminOverview({
  dogCount,
  userCount,
  upcoming,
}: {
  dogCount: number;
  userCount: number;
  upcoming: {
    dogId: string;
    dogName: string;
    name: string;
    nextDueOn: string;
    days: number;
  }[];
}) {
  const t = getT();
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });

  return (
    <section className="mb-6 space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <Stat label={t('admin.statDogs')} value={dogCount} />
        <Stat label={t('admin.statUsers')} value={userCount} />
        <Stat label={t('admin.statVaccineDue')} value={upcoming.length} highlight={upcoming.length > 0} />
      </div>

      {upcoming.length > 0 && (
        <div className="dark-card">
          <p className="mb-2 text-sm font-semibold text-brand-cream">
            {t('admin.vaccineDueTitle')}
          </p>
          <ul className="space-y-1.5">
            {upcoming.slice(0, 6).map((v) => (
              <li
                key={`${v.dogId}-${v.name}`}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <Link
                  href={`/admin?tab=progress&dog=${v.dogId}`}
                  className="min-w-0 truncate text-brand-cream hover:text-brand-goldText"
                >
                  <span className="font-medium">{v.dogName}</span>{' '}
                  <span className="text-brand-muted">· {v.name}</span>
                </Link>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                    v.days < 0
                      ? 'bg-red-500/15 text-red-600'
                      : 'bg-brand-gold/15 text-brand-goldText'
                  }`}
                >
                  {v.days < 0
                    ? `${t('admin.overduePrefix')} ${Math.abs(v.days)} ${t('admin.daysUnit')}`
                    : v.days === 0
                      ? t('admin.today')
                      : `${fmt(v.nextDueOn)} · ${t('admin.inPrefix')} ${v.days} ${t('admin.daysUnit')}`}
                </span>
              </li>
            ))}
          </ul>
          {upcoming.length > 6 && (
            <p className="mt-2 text-xs text-brand-muted">
              {t('admin.andMorePrefix')} {upcoming.length - 6} {t('admin.itemsUnit')}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-card border border-black/5 bg-brand-bgSoft p-4 text-center">
      <div
        className={`text-2xl font-bold ${highlight ? 'text-brand-goldText' : 'text-brand-cream'}`}
      >
        {value}
      </div>
      <div className="mt-0.5 text-xs text-brand-muted">{label}</div>
    </div>
  );
}

async function GuidesEditor() {
  const t = getT();
  const lessons = await getLessons();
  return (
    <section className="space-y-3">
      <p className="text-sm text-brand-muted">
        {t('admin.guidesHelp')}
      </p>
      {lessons.map((lesson) => {
        const num = String(lesson.id).padStart(2, '0');
        const filled = !!lesson.content;
        return (
          <details key={lesson.id} className="dark-card">
            <summary className="flex cursor-pointer items-center justify-between gap-2">
              <span className="font-medium text-brand-cream">
                <span className="text-brand-goldText">{num}</span> {lesson.name_th}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  filled
                    ? 'bg-brand-green/15 text-brand-green'
                    : 'bg-black/5 text-brand-muted'
                }`}
              >
                {filled ? t('admin.hasContent') : t('admin.empty')}
              </span>
            </summary>

            <form action={updateLessonContent} className="mt-4 space-y-3">
              <input type="hidden" name="lessonId" value={lesson.id} />
              <div>
                <label className="label">{t('admin.summaryLabel')}</label>
                <input
                  name="summary"
                  defaultValue={lesson.summary ?? ''}
                  className="input"
                  placeholder={t('admin.summaryPlaceholder')}
                />
              </div>
              <div>
                <label className="label">{t('admin.guideContentLabel')}</label>
                <MarkdownEditor
                  name="content"
                  defaultValue={lesson.content ?? ''}
                  rows={10}
                  placeholder={t('admin.guideContentPlaceholder')}
                />
              </div>
              <div className="flex items-center gap-3">
                <SubmitButton>{t('admin.save')}</SubmitButton>
                <Link
                  href={`/games/${lesson.slug ?? lesson.id}`}
                  className="text-sm text-brand-teal hover:underline"
                >
                  {t('admin.openGuidePage')} →
                </Link>
              </div>
            </form>
          </details>
        );
      })}
    </section>
  );
}

const CLAIM_STATUS: { value: string; label: string; cls: string }[] = [
  { value: 'new', label: 'admin.claimNew', cls: 'bg-brand-gold/15 text-brand-goldText' },
  { value: 'contacted', label: 'admin.claimContacted', cls: 'bg-brand-blue/15 text-brand-blue' },
  { value: 'attended', label: 'admin.claimAttended', cls: 'bg-brand-green/15 text-brand-green' },
  { value: 'expired', label: 'admin.claimExpired', cls: 'bg-black/10 text-brand-muted' },
];

async function VoucherManager() {
  const t = getT();
  const [campaigns, claims] = await Promise.all([
    getCampaignsWithCounts(),
    getClaims(),
  ]);
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://app.dogsanook.com';

  return (
    <div className="space-y-6">
      {/* Create campaign */}
      <details className="dark-card">
        <summary className="cursor-pointer font-medium text-brand-cream">
          + {t('admin.createCampaign')}
        </summary>
        <form action={createCampaign} className="mt-4 space-y-3">
          <div>
            <label className="label">{t('admin.campaignNameLabel')} *</label>
            <input name="name" required className="input" placeholder={t('admin.campaignNamePlaceholder')} />
          </div>
          <div>
            <label className="label">{t('admin.slugLabel')} *</label>
            <input
              name="slug"
              required
              className="input"
              placeholder={t('admin.slugPlaceholder')}
            />
            <p className="mt-1 text-xs text-brand-muted">
              {t('admin.slugPreviewLabel')} {appUrl}/claim/<span className="text-brand-goldText">slug</span>
            </p>
          </div>
          <div>
            <label className="label">{t('admin.partnerOptionalLabel')}</label>
            <input
              name="partner"
              className="input"
              placeholder={t('admin.partnerPlaceholder')}
            />
          </div>
          <div>
            <label className="label">{t('admin.descriptionClaimLabel')}</label>
            <MarkdownEditor
              name="description"
              rows={6}
              placeholder={t('admin.campaignDescPlaceholder')}
            />
          </div>
          <div>
            <label className="label">{t('admin.maxClaimsLabel')}</label>
            <input name="max_claims" inputMode="numeric" className="input" placeholder={t('admin.maxClaimsPlaceholder')} />
          </div>
          <SubmitButton pendingText={t('admin.creatingPending')}>{t('admin.createCampaignSubmit')}</SubmitButton>
        </form>
      </details>

      {/* Campaign list */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-cream">{t('admin.campaignsHeading')}</h3>
        {campaigns.length === 0 ? (
          <p className="text-sm text-brand-muted">{t('admin.noCampaigns')}</p>
        ) : (
          campaigns.map((c) => (
            <div key={c.id} className="dark-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-brand-cream">
                    {c.name}{' '}
                    <span
                      className={`ml-1 rounded-full px-2 py-0.5 text-xs ${
                        c.active
                          ? 'bg-brand-green/15 text-brand-green'
                          : 'bg-black/10 text-brand-muted'
                      }`}
                    >
                      {c.active ? t('admin.campaignOpen') : t('admin.campaignClosedBadge')}
                    </span>
                  </p>
                  {c.partner && (
                    <p className="text-xs text-brand-muted">{t('admin.withPartnerPrefix')} {c.partner}</p>
                  )}
                  <p className="mt-1 break-all text-xs text-brand-goldText">
                    {appUrl}/claim/{c.slug}
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">
                    {t('admin.claimedPrefix')} {c.claim_count}
                    {c.max_claims != null ? ` / ${c.max_claims}` : ''} {t('admin.claimsUnit')}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <QrButton url={`${appUrl}/claim/${c.slug}`} filename={`qr-${c.slug}`} />
                  <form action={toggleCampaign}>
                    <input type="hidden" name="campaignId" value={c.id} />
                    <input type="hidden" name="active" value={(!c.active).toString()} />
                    <button type="submit" className="btn-ghost">
                      {c.active ? t('admin.campaignCloseBtn') : t('admin.campaignOpen')}
                    </button>
                  </form>
                </div>
              </div>

              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-brand-goldText">
                  {t('admin.editCampaign')}
                </summary>
                <form action={updateCampaign} className="mt-3 space-y-3">
                  <input type="hidden" name="campaignId" value={c.id} />
                  <div>
                    <label className="label">{t('admin.campaignNameLabel')} *</label>
                    <input name="name" defaultValue={c.name} required className="input" />
                  </div>
                  <div>
                    <label className="label">{t('admin.slugLabel')} *</label>
                    <input name="slug" defaultValue={c.slug} required className="input" />
                    <p className="mt-1 text-xs text-brand-muted">
                      ⚠️ {t('admin.slugChangeWarning')}
                    </p>
                  </div>
                  <div>
                    <label className="label">{t('admin.partnerLabel')}</label>
                    <input name="partner" defaultValue={c.partner ?? ''} className="input" />
                  </div>
                  <div>
                    <label className="label">{t('admin.descriptionLabel')}</label>
                    <MarkdownEditor
                      name="description"
                      defaultValue={c.description ?? ''}
                      rows={6}
                    />
                  </div>
                  <div>
                    <label className="label">{t('admin.maxClaimsLabel')}</label>
                    <input
                      name="max_claims"
                      defaultValue={c.max_claims ?? ''}
                      inputMode="numeric"
                      className="input"
                    />
                  </div>
                  <SubmitButton>{t('admin.save')}</SubmitButton>
                </form>
              </details>
            </div>
          ))
        )}
      </section>

      {/* Claims list */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-cream">
          {t('admin.claimsListHeading')} ({claims.length})
        </h3>
        {claims.length === 0 ? (
          <p className="text-sm text-brand-muted">{t('admin.noClaims')}</p>
        ) : (
          claims.map((claim) => (
            <div key={claim.id} className="dark-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-brand-cream">
                    {claim.dog?.name ?? t('admin.unknownDog')}
                    {claim.dog?.breed ? ` · ${claim.dog.breed}` : ''}
                  </p>
                  <p className="text-xs text-brand-muted">
                    LINE: {claim.profile?.display_name ?? '—'} ·{' '}
                    {claim.campaign?.name ?? ''}
                  </p>
                  {claim.phone && (
                    <p className="text-xs text-brand-muted">{t('admin.phoneLabel')}: {claim.phone}</p>
                  )}
                  {claim.line_id && (
                    <p className="text-xs text-brand-muted">LINE: {claim.line_id}</p>
                  )}
                  {claim.contact && !claim.phone && !claim.line_id && (
                    <p className="text-xs text-brand-muted">{t('admin.contactLabel')}: {claim.contact}</p>
                  )}
                  <p className="mt-1 font-mono text-sm text-brand-goldText">
                    {claim.code}
                  </p>
                </div>
                <form action={setClaimStatus} className="flex items-center gap-1">
                  <input type="hidden" name="claimId" value={claim.id} />
                  <select
                    name="status"
                    defaultValue={claim.status}
                    className="rounded-lg border border-black/10 bg-brand-bg px-2 py-1.5 text-sm text-brand-cream"
                  >
                    {CLAIM_STATUS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {t(s.label)}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn-ghost">
                    {t('admin.updateBtn')}
                  </button>
                </form>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

async function ReferralsManager() {
  const t = getT();
  const referrals = await getReferrals();

  return (
    <div className="space-y-4">
      <p className="text-sm text-brand-muted">
        {t('admin.referralsHelp')}
      </p>

      {referrals.length === 0 ? (
        <p className="text-sm text-brand-muted">{t('admin.noReferrals')}</p>
      ) : (
        referrals.map(({ referred, referrerName }) => (
          <div key={referred.id} className="dark-card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium text-brand-cream">
                  {referred.display_name || t('admin.userFallback')}
                </p>
                <p className="text-xs text-brand-muted">
                  {t('admin.referredByLabel')} <span className="text-brand-goldText">{referrerName || t('admin.unknownFallback')}</span>
                  {' · '}
                  {new Date(referred.created_at).toLocaleDateString('th-TH', {
                    day: 'numeric',
                    month: 'short',
                    year: '2-digit',
                  })}
                </p>
              </div>
            </div>

            <details className="mt-3">
              <summary className="cursor-pointer text-sm text-brand-goldText">
                + {t('admin.recordRewardSummary')}
              </summary>
              <form action={createReferralReward} className="mt-3 space-y-2">
                <input type="hidden" name="referredId" value={referred.id} />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label">{t('admin.rewardAmountLabel')}</label>
                    <input
                      name="amount"
                      inputMode="numeric"
                      className="input"
                      placeholder={t('admin.rewardAmountPlaceholder')}
                    />
                  </div>
                  <div>
                    <label className="label">{t('admin.noteLabel')}</label>
                    <input name="note" className="input" placeholder={t('admin.notePlaceholder')} />
                  </div>
                </div>
                <SubmitButton>{t('admin.recordRewardSubmit')}</SubmitButton>
              </form>
            </details>
          </div>
        ))
      )}
    </div>
  );
}

async function ProgressManager({ dogId }: { dogId: string }) {
  const t = getT();
  const dogs = await getAllDogs();
  const dog = dogs.find((d) => d.id === dogId);
  if (!dog) {
    return (
      <p className="text-sm text-brand-muted">
        {t('admin.dogNotFound')} ·{' '}
        <Link href="/admin?tab=dogs" className="text-brand-goldText">
          {t('admin.backToDogList')}
        </Link>
      </p>
    );
  }

  const { lessons, photos } = await getDogProgress(dogId);
  const lessonList = lessons.map((l) => l.lesson);

  return (
    <div className="space-y-6">
      <Link href="/admin?tab=dogs" className="text-sm text-brand-goldText">
        ← {t('admin.backToDogList')}
      </Link>

      <section className="dark-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DogAvatar dog={dog} size={64} />
          <div>
            <h2 className="text-xl font-bold text-brand-cream">{dog.name}</h2>
            <p className="text-sm text-brand-muted">
              {dog.breed || t('admin.unknownBreed')} ·{' '}
              {dogOwners(dog).length
                ? dogOwners(dog)
                    .map((o) => o.display_name || o.id.slice(0, 6))
                    .join(', ')
                : t('admin.noOwner')}
            </p>
          </div>
        </div>
        <Link
          href={`/admin/preview/${dog.id}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-teal/50 px-4 py-2 text-sm font-medium text-brand-teal transition hover:bg-brand-teal/10"
        >
          👁 {t('admin.viewOwnerPerspective')}
        </Link>
      </section>

      {/* Media consent status — teacher checks before recording */}
      {dog.media_consent ? (
        <p className="rounded-xl border border-brand-green/25 bg-brand-green/10 px-4 py-2.5 text-sm text-brand-green">
          ✓ {t('admin.mediaConsentYes')}
        </p>
      ) : (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700">
          ⚠️ {t('admin.mediaConsentNo')}
        </p>
      )}

      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-goldText">{t('admin.markProgress10')}</h3>
        <div className="space-y-3">
          {lessons.map((view) => (
            <AdminGameCard key={view.lesson.id} dogId={dogId} view={view} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-cream">{t('admin.trainingMedia')}</h3>

        <div className="dark-card">
          <MediaUploader dogId={dogId} withCaption lessons={lessonList} />
        </div>

        {photos.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo) => (
              <figure
                key={photo.id}
                className="overflow-hidden rounded-2xl border border-black/5 bg-brand-bgSoft"
              >
                {photo.media_type === 'video' ? (
                  <video
                    src={photo.photo_url}
                    controls
                    className="aspect-square w-full bg-black object-cover"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photo.photo_url}
                    alt={photo.caption ?? t('admin.trainingPhotoAlt')}
                    className="aspect-square w-full object-cover"
                  />
                )}
                <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-brand-muted">
                  <span className="truncate">{photo.caption ?? t('admin.trainingFallback')}</span>
                  <form action={deleteSessionPhoto}>
                    <input type="hidden" name="photoId" value={photo.id} />
                    <button
                      type="submit"
                      aria-label={t('admin.delete')}
                      className="text-red-600 hover:text-red-700"
                    >
                      {t('admin.delete')}
                    </button>
                  </form>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
