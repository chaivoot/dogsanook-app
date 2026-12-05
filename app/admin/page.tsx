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
} from '@/lib/data';
import { dogOwners } from '@/lib/types';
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

type Tab = 'users' | 'dogs' | 'guides' | 'vouchers' | 'referrals' | 'progress';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: { tab?: Tab; dog?: string; saved?: string };
}) {
  const profile = await requireProfile();
  if (!isStaff(profile)) redirect('/dashboard');

  const tab: Tab = searchParams.tab ?? 'users';
  const saved = searchParams.saved === '1';
  const [profiles, dogs, upcomingVaccines] = await Promise.all([
    getAllProfiles(),
    getAllDogs(),
    getUpcomingVaccinations(31),
  ]);
  const owners = profiles.filter((p) => p.status !== 'blocked');

  return (
    <div className="min-h-dvh">
      <AppHeader profile={profile} />

      <main className="mx-auto max-w-2xl px-5 py-6">
        <h1 className="mb-4 text-2xl font-bold text-brand-cream">แอดมิน</h1>

        <AdminOverview
          dogCount={dogs.length}
          userCount={profiles.length}
          upcoming={upcomingVaccines}
        />

        {saved && (
          <p className="mb-4 rounded-xl border border-brand-green/25 bg-brand-green/10 px-4 py-2.5 text-sm text-brand-green">
            ✓ บันทึกเรียบร้อยแล้ว
          </p>
        )}

        {/* Tabs */}
        <nav className="mb-6 flex flex-wrap gap-2">
          <TabLink tab="users" current={tab} label="ผู้ใช้" />
          <TabLink tab="dogs" current={tab} label="น้องหมา" />
          <TabLink tab="guides" current={tab} label="คู่มือ" />
          <TabLink tab="vouchers" current={tab} label="Voucher" />
          <TabLink tab="referrals" current={tab} label="แนะนำเพื่อน" />
        </nav>

        {tab === 'users' && (
          <section className="space-y-3">
            {profiles.length === 0 ? (
              <p className="text-sm text-brand-muted">ยังไม่มีผู้ใช้</p>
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
                + เพิ่มน้องหมาใหม่
              </summary>
              <ResetForm action={createDog} className="mt-4 space-y-3">
                <div>
                  <label className="label">ชื่อน้อง</label>
                  <input name="name" required className="input" />
                </div>
                <div>
                  <label className="label">พันธุ์</label>
                  <input name="breed" className="input" placeholder="เช่น Shetland Sheepdog" list="dog-breeds" />
                </div>
                <div>
                  <label className="label">เจ้าของ</label>
                  <select name="ownerId" className="input" defaultValue="">
                    <option value="">— ยังไม่ผูกเจ้าของ —</option>
                    {owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.display_name || o.id.slice(0, 8)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">รูปน้อง (ไม่บังคับ)</label>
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
                    กำลังฝึกกับครูในช่วงนี้
                  </span>
                </label>
                <label className="flex items-start gap-2 rounded-xl border border-black/10 bg-brand-bg/50 px-3 py-2.5">
                  <input type="checkbox" name="training_only" className="mt-0.5" />
                  <span className="text-sm text-brand-cream">
                    ฝึกอย่างเดียว
                    <span className="block text-xs text-brand-muted">
                      สำหรับน้องที่เจ้าของยังไม่ได้ใช้บริการ — โฟกัสที่เกม ซ่อนแท็บสุขภาพ/โภชนาการ
                    </span>
                  </span>
                </label>
                <SubmitButton pendingText="กำลังเพิ่ม…">เพิ่มน้อง</SubmitButton>
              </ResetForm>
            </details>

            {dogs.length === 0 ? (
              <p className="text-sm text-brand-muted">ยังไม่มีน้องหมา</p>
            ) : (
              [...dogs]
                .sort((a, b) => Number(b.active_training) - Number(a.active_training))
                .map((dog) => <DogRow key={dog.id} dog={dog} owners={owners} />)
            )}
          </section>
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
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });

  return (
    <section className="mb-6 space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="น้องหมา" value={dogCount} />
        <Stat label="ผู้ใช้" value={userCount} />
        <Stat label="วัคซีนใกล้ครบ" value={upcoming.length} highlight={upcoming.length > 0} />
      </div>

      {upcoming.length > 0 && (
        <div className="dark-card">
          <p className="mb-2 text-sm font-semibold text-brand-cream">
            วัคซีนใกล้ครบกำหนด (31 วัน)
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
                    ? `เลย ${Math.abs(v.days)} วัน`
                    : v.days === 0
                      ? 'วันนี้'
                      : `${fmt(v.nextDueOn)} · อีก ${v.days} วัน`}
                </span>
              </li>
            ))}
          </ul>
          {upcoming.length > 6 && (
            <p className="mt-2 text-xs text-brand-muted">
              และอีก {upcoming.length - 6} รายการ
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
  const lessons = await getLessons();
  return (
    <section className="space-y-3">
      <p className="text-sm text-brand-muted">
        ใส่/แก้เนื้อหาคู่มือแต่ละเกม (รองรับ Markdown เช่น **ตัวหนา**, - รายการ)
        เจ้าของจะกดดูได้จากการ์ดเกมในหน้าของตัวเอง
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
                {filled ? 'มีเนื้อหา' : 'ว่าง'}
              </span>
            </summary>

            <form action={updateLessonContent} className="mt-4 space-y-3">
              <input type="hidden" name="lessonId" value={lesson.id} />
              <div>
                <label className="label">สรุปสั้นๆ (ไม่บังคับ)</label>
                <input
                  name="summary"
                  defaultValue={lesson.summary ?? ''}
                  className="input"
                  placeholder="1 บรรทัดอธิบายเกมนี้"
                />
              </div>
              <div>
                <label className="label">เนื้อหาคู่มือ</label>
                <MarkdownEditor
                  name="content"
                  defaultValue={lesson.content ?? ''}
                  rows={10}
                  placeholder="วางเนื้อหาจากคู่มือได้เลย · กดปุ่มด้านบนเพื่อใส่หัวข้อ/ตัวหนา/รายการ"
                />
              </div>
              <div className="flex items-center gap-3">
                <SubmitButton>บันทึก</SubmitButton>
                <Link
                  href={`/games/${lesson.slug ?? lesson.id}`}
                  className="text-sm text-brand-teal hover:underline"
                >
                  เปิดหน้าคู่มือ →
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
  { value: 'new', label: 'ใหม่', cls: 'bg-brand-gold/15 text-brand-goldText' },
  { value: 'contacted', label: 'ติดต่อแล้ว', cls: 'bg-brand-blue/15 text-brand-blue' },
  { value: 'attended', label: 'มาเรียนแล้ว', cls: 'bg-brand-green/15 text-brand-green' },
  { value: 'expired', label: 'หมดอายุ', cls: 'bg-black/10 text-brand-muted' },
];

async function VoucherManager() {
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
          + สร้างแคมเปญใหม่
        </summary>
        <form action={createCampaign} className="mt-4 space-y-3">
          <div>
            <label className="label">ชื่อแคมเปญ *</label>
            <input name="name" required className="input" placeholder="เช่น ทดลองเรียนฟรี 1 คาบ" />
          </div>
          <div>
            <label className="label">ลิงก์ (slug) *</label>
            <input
              name="slug"
              required
              className="input"
              placeholder="เช่น free-trial-vetabc (a-z, 0-9, -)"
            />
            <p className="mt-1 text-xs text-brand-muted">
              จะได้ลิงก์ {appUrl}/claim/<span className="text-brand-goldText">slug</span>
            </p>
          </div>
          <div>
            <label className="label">พาร์ทเนอร์ (ไม่บังคับ)</label>
            <input
              name="partner"
              className="input"
              placeholder="เช่น รพส. / งานอีเวนต์ / ฟาร์มที่รับน้องมา"
            />
          </div>
          <div>
            <label className="label">คำอธิบาย (โชว์บนหน้าเคลม)</label>
            <MarkdownEditor
              name="description"
              rows={6}
              placeholder="เล่ารายละเอียดแคมเปญ · กดปุ่มด้านบนเพื่อใส่หัวข้อ/ตัวหนา/รายการ"
            />
          </div>
          <div>
            <label className="label">จำกัดจำนวนสิทธิ์ (เว้นว่าง = ไม่จำกัด)</label>
            <input name="max_claims" inputMode="numeric" className="input" placeholder="เช่น 50" />
          </div>
          <SubmitButton pendingText="กำลังสร้าง…">สร้างแคมเปญ</SubmitButton>
        </form>
      </details>

      {/* Campaign list */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-cream">แคมเปญ</h3>
        {campaigns.length === 0 ? (
          <p className="text-sm text-brand-muted">ยังไม่มีแคมเปญ</p>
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
                      {c.active ? 'เปิดรับ' : 'ปิด'}
                    </span>
                  </p>
                  {c.partner && (
                    <p className="text-xs text-brand-muted">ร่วมกับ {c.partner}</p>
                  )}
                  <p className="mt-1 break-all text-xs text-brand-goldText">
                    {appUrl}/claim/{c.slug}
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">
                    เคลมแล้ว {c.claim_count}
                    {c.max_claims != null ? ` / ${c.max_claims}` : ''} สิทธิ์
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <QrButton url={`${appUrl}/claim/${c.slug}`} filename={`qr-${c.slug}`} />
                  <form action={toggleCampaign}>
                    <input type="hidden" name="campaignId" value={c.id} />
                    <input type="hidden" name="active" value={(!c.active).toString()} />
                    <button type="submit" className="btn-ghost">
                      {c.active ? 'ปิดรับ' : 'เปิดรับ'}
                    </button>
                  </form>
                </div>
              </div>

              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-brand-goldText">
                  แก้ไขแคมเปญ
                </summary>
                <form action={updateCampaign} className="mt-3 space-y-3">
                  <input type="hidden" name="campaignId" value={c.id} />
                  <div>
                    <label className="label">ชื่อแคมเปญ *</label>
                    <input name="name" defaultValue={c.name} required className="input" />
                  </div>
                  <div>
                    <label className="label">ลิงก์ (slug) *</label>
                    <input name="slug" defaultValue={c.slug} required className="input" />
                    <p className="mt-1 text-xs text-brand-muted">
                      ⚠️ ถ้าเปลี่ยน slug ลิงก์/QR เดิมที่แจกไปแล้วจะใช้ไม่ได้
                    </p>
                  </div>
                  <div>
                    <label className="label">พาร์ทเนอร์</label>
                    <input name="partner" defaultValue={c.partner ?? ''} className="input" />
                  </div>
                  <div>
                    <label className="label">คำอธิบาย</label>
                    <MarkdownEditor
                      name="description"
                      defaultValue={c.description ?? ''}
                      rows={6}
                    />
                  </div>
                  <div>
                    <label className="label">จำกัดจำนวนสิทธิ์ (เว้นว่าง = ไม่จำกัด)</label>
                    <input
                      name="max_claims"
                      defaultValue={c.max_claims ?? ''}
                      inputMode="numeric"
                      className="input"
                    />
                  </div>
                  <SubmitButton>บันทึก</SubmitButton>
                </form>
              </details>
            </div>
          ))
        )}
      </section>

      {/* Claims list */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-cream">
          รายการเคลม ({claims.length})
        </h3>
        {claims.length === 0 ? (
          <p className="text-sm text-brand-muted">ยังไม่มีคนเคลม</p>
        ) : (
          claims.map((claim) => (
            <div key={claim.id} className="dark-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-brand-cream">
                    {claim.dog?.name ?? 'ไม่ระบุน้อง'}
                    {claim.dog?.breed ? ` · ${claim.dog.breed}` : ''}
                  </p>
                  <p className="text-xs text-brand-muted">
                    LINE: {claim.profile?.display_name ?? '—'} ·{' '}
                    {claim.campaign?.name ?? ''}
                  </p>
                  {claim.phone && (
                    <p className="text-xs text-brand-muted">โทร: {claim.phone}</p>
                  )}
                  {claim.line_id && (
                    <p className="text-xs text-brand-muted">LINE: {claim.line_id}</p>
                  )}
                  {claim.contact && !claim.phone && !claim.line_id && (
                    <p className="text-xs text-brand-muted">ติดต่อ: {claim.contact}</p>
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
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn-ghost">
                    อัปเดต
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
  const referrals = await getReferrals();

  return (
    <div className="space-y-4">
      <p className="text-sm text-brand-muted">
        คนที่สมัครผ่านลิงก์แนะนำ — เมื่อเขาซื้อบริการ (นอกแอป) กดบันทึกส่วนแบ่งให้คนแนะนำได้ที่นี่
      </p>

      {referrals.length === 0 ? (
        <p className="text-sm text-brand-muted">ยังไม่มีคนสมัครผ่านลิงก์แนะนำ</p>
      ) : (
        referrals.map(({ referred, referrerName }) => (
          <div key={referred.id} className="dark-card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium text-brand-cream">
                  {referred.display_name || 'ผู้ใช้'}
                </p>
                <p className="text-xs text-brand-muted">
                  แนะนำโดย <span className="text-brand-goldText">{referrerName || 'ไม่ทราบ'}</span>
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
                + บันทึกส่วนแบ่ง (เมื่อซื้อแล้ว)
              </summary>
              <form action={createReferralReward} className="mt-3 space-y-2">
                <input type="hidden" name="referredId" value={referred.id} />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label">ยอดส่วนแบ่ง (บาท)</label>
                    <input
                      name="amount"
                      inputMode="numeric"
                      className="input"
                      placeholder="เช่น 200"
                    />
                  </div>
                  <div>
                    <label className="label">หมายเหตุ</label>
                    <input name="note" className="input" placeholder="เช่น ซื้ออาหาร 1 ถุง" />
                  </div>
                </div>
                <SubmitButton>บันทึกส่วนแบ่ง</SubmitButton>
              </form>
            </details>
          </div>
        ))
      )}
    </div>
  );
}

async function ProgressManager({ dogId }: { dogId: string }) {
  const dogs = await getAllDogs();
  const dog = dogs.find((d) => d.id === dogId);
  if (!dog) {
    return (
      <p className="text-sm text-brand-muted">
        ไม่พบน้องหมา ·{' '}
        <Link href="/admin?tab=dogs" className="text-brand-goldText">
          กลับไปรายการน้อง
        </Link>
      </p>
    );
  }

  const { lessons, photos } = await getDogProgress(dogId);
  const lessonList = lessons.map((l) => l.lesson);

  return (
    <div className="space-y-6">
      <Link href="/admin?tab=dogs" className="text-sm text-brand-goldText">
        ← กลับไปรายการน้อง
      </Link>

      <section className="dark-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <DogAvatar dog={dog} size={64} />
          <div>
            <h2 className="text-xl font-bold text-brand-cream">{dog.name}</h2>
            <p className="text-sm text-brand-muted">
              {dog.breed || 'ไม่ระบุพันธุ์'} ·{' '}
              {dogOwners(dog).length
                ? dogOwners(dog)
                    .map((o) => o.display_name || o.id.slice(0, 6))
                    .join(', ')
                : 'ยังไม่มีเจ้าของ'}
            </p>
          </div>
        </div>
        <Link
          href={`/admin/preview/${dog.id}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-teal/50 px-4 py-2 text-sm font-medium text-brand-teal transition hover:bg-brand-teal/10"
        >
          👁 ดูมุมมองเจ้าของ
        </Link>
      </section>

      {/* Media consent status — teacher checks before recording */}
      {dog.media_consent ? (
        <p className="rounded-xl border border-brand-green/25 bg-brand-green/10 px-4 py-2.5 text-sm text-brand-green">
          ✓ เจ้าของยินยอมให้บันทึกภาพ/วิดีโอระหว่างฝึกแล้ว
        </p>
      ) : (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700">
          ⚠️ เจ้าของยังไม่ยินยอมให้บันทึกภาพ/วิดีโอ — ควรขอความยินยอมก่อนถ่าย
        </p>
      )}

      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-goldText">มาร์กความคืบหน้า 10 เกม</h3>
        <div className="space-y-3">
          {lessons.map((view) => (
            <AdminGameCard key={view.lesson.id} dogId={dogId} view={view} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-bold text-brand-cream">รูป/วิดีโอการฝึก</h3>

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
                    alt={photo.caption ?? 'รูปการฝึก'}
                    className="aspect-square w-full object-cover"
                  />
                )}
                <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-brand-muted">
                  <span className="truncate">{photo.caption ?? 'การฝึก'}</span>
                  <form action={deleteSessionPhoto}>
                    <input type="hidden" name="photoId" value={photo.id} />
                    <button
                      type="submit"
                      aria-label="ลบ"
                      className="text-red-600 hover:text-red-700"
                    >
                      ลบ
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
