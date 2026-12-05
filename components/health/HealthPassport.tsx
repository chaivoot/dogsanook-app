import type { Dog, Vaccination, WeightLog } from '@/lib/types';
import { dailyEnergy, ageYearsMonths, ACTIVITY_LABEL_KEY, type ActivityLevel } from '@/lib/der';
import { getT } from '@/lib/i18n-server';
import SubmitButton from '@/components/SubmitButton';
import ResetForm from '@/components/ResetForm';
import DerRing from './DerRing';
import WeightTrend from './WeightTrend';
import {
  saveDogHealth,
  logWeight,
  addVaccination,
  updateVaccination,
  deleteVaccination,
} from '@/app/dashboard/actions';

const ACTIVITY_OPTIONS: ActivityLevel[] = [
  'weight_loss',
  'senior',
  'normal',
  'active',
  'working',
  'puppy',
];

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
}

const SEX_KEY: Record<string, string> = {
  male: 'health.sexFull.male',
  female: 'health.sexFull.female',
};

/** Compose an age label from whole years/months with translated unit words. */
function ageText(
  p: { years: number; months: number } | null,
  t: (key: string) => string,
): string | null {
  if (!p) return null;
  const { years, months } = p;
  if (years === 0) return `${months} ${t('nutri.age.months')}`;
  if (months === 0) return `${years} ${t('nutri.age.years')}`;
  return `${years} ${t('nutri.age.years')} ${months} ${t('nutri.age.months')}`;
}

/** Whole days from today until `iso` (negative = overdue), date-only. */
function daysUntil(iso: string | null): number | null {
  if (!iso) return null;
  const due = new Date(iso);
  if (Number.isNaN(due.getTime())) return null;
  const today = new Date();
  const a = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
  const b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((a - b) / 86400000);
}

/** The next appointment: nearest upcoming due date, else the least-overdue. */
function nextDueVaccine(list: Vaccination[]): { v: Vaccination; days: number } | null {
  const withDays = list
    .filter((v) => v.next_due_on)
    .map((v) => ({ v, days: daysUntil(v.next_due_on)! }))
    .filter((x) => x.days != null);
  if (withDays.length === 0) return null;
  const upcoming = withDays.filter((x) => x.days >= 0).sort((a, b) => a.days - b.days);
  if (upcoming.length > 0) return upcoming[0];
  // all overdue → closest to today (largest, i.e. least negative)
  return withDays.sort((a, b) => b.days - a.days)[0];
}

/** Every vaccine whose next dose is due within `within` days (incl. overdue). */
function dueSoonVaccines(
  list: Vaccination[],
  within = 31,
): { v: Vaccination; days: number }[] {
  return list
    .filter((v) => v.next_due_on)
    .map((v) => ({ v, days: daysUntil(v.next_due_on)! }))
    .filter((x) => x.days != null && x.days < within)
    .sort((a, b) => a.days - b.days);
}

/** Keep only the most recent dose of each vaccine name (by given date), so a
 *  new booster supersedes the old reminder instead of double-counting. */
function latestPerName(list: Vaccination[]): Vaccination[] {
  const byName = new Map<string, Vaccination>();
  for (const v of list) {
    const key = v.name.trim();
    const cur = byName.get(key);
    const a = v.given_on ? Date.parse(v.given_on) : -Infinity;
    const b = cur?.given_on ? Date.parse(cur.given_on) : -Infinity;
    if (!cur || a > b) byName.set(key, v);
  }
  return [...byName.values()];
}

/** Group every dose by vaccine name, newest dose first within each group. */
function groupByName(list: Vaccination[]): { name: string; doses: Vaccination[] }[] {
  const map = new Map<string, Vaccination[]>();
  for (const v of list) {
    const key = v.name.trim();
    const arr = map.get(key) ?? [];
    arr.push(v);
    map.set(key, arr);
  }
  return [...map.entries()].map(([name, doses]) => ({
    name,
    doses: doses.sort((a, b) => (b.given_on ?? '').localeCompare(a.given_on ?? '')),
  }));
}

const isoToday = () => new Date().toISOString().slice(0, 10);
const isoPlusYear = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
};

const VACCINE_TYPES = [
  'วัคซีนรวม 5 โรค',
  'วัคซีนรวม 4 โรค',
  'พิษสุนัขบ้า',
  'โรคฉี่หนู (Leptospirosis)',
  'หลอดลมอักเสบติดต่อ (Kennel cough)',
  'ไข้หัดสุนัข',
  'พาร์โวไวรัส',
];

const VACCINE_BRANDS = [
  'Nobivac',
  'Vanguard',
  'Versican',
  'Recombitek',
  'Defensor',
  'Rabisin',
  'Leptoferm',
  'Canigen',
  'Biocan',
  'Eurican',
  'Bronchi-Shield',
];

const REACTION_LABEL_KEY: Record<string, string> = {
  none: 'health.reaction.none',
  mild: 'health.reaction.mild',
  severe: 'health.reaction.severe',
};
const REACTION_CLASS: Record<string, string> = {
  none: 'bg-brand-green/15 text-brand-green',
  mild: 'bg-amber-500/15 text-amber-700',
  severe: 'bg-red-500/15 text-[#c0392b]',
};

/** Brand input (with suggestions) — sits right after the vaccine type. */
function BrandField({ brand }: { brand?: string | null }) {
  const t = getT();
  return (
    <input
      name="brand"
      defaultValue={brand ?? ''}
      className="input"
      placeholder={t('health.vacc.brand.ph')}
      list="vaccine-brands"
    />
  );
}

/** Post-shot reaction select + note, shared by the add/edit forms. */
function ReactionFields({
  reaction,
  reactionNote,
}: {
  reaction?: string | null;
  reactionNote?: string | null;
}) {
  const t = getT();
  return (
    <div className="grid grid-cols-2 gap-2">
      <div>
        <label className="label">{t('health.vacc.afterShot')}</label>
        <select name="reaction" defaultValue={reaction ?? ''} className="input">
          <option value="">{t('health.unset')}</option>
          <option value="none">{t('health.reaction.none')}</option>
          <option value="mild">{t('health.reaction.mild')}</option>
          <option value="severe">{t('health.reaction.severe')}</option>
        </select>
      </div>
      <div>
        <label className="label">{t('health.vacc.symptom')}</label>
        <input
          name="reaction_note"
          defaultValue={reactionNote ?? ''}
          className="input"
          placeholder={t('health.vacc.symptom.ph')}
        />
      </div>
    </div>
  );
}

/** One vaccine group in the full list: dose history + a "record new dose". */
function VaccineGroup({
  dogId,
  name,
  doses,
}: {
  dogId: string;
  name: string;
  doses: Vaccination[];
}) {
  const t = getT();
  return (
    <div className="rounded-xl border border-black/5 bg-brand-bg/50 p-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-brand-cream">{name}</div>
        <span className="text-xs text-brand-muted">{doses.length} {t('health.vacc.doseCount')}</span>
      </div>
      <ul className="mt-2 space-y-1.5">
        {doses.map((v, i) => (
          <li key={v.id} className="text-xs">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  i === 0 ? 'bg-brand-green' : 'bg-black/10'
                }`}
              />
              <span className="min-w-0 flex-1 text-brand-muted">
                {v.brand ? (
                  <span className="text-brand-cream">{v.brand} · </span>
                ) : null}
                {fmtDate(v.given_on)}
                {v.clinic ? ` · ${v.clinic}` : ''}
                {v.next_due_on ? ` · ${t('health.vacc.next')} ${fmtDate(v.next_due_on)}` : ''}
                {v.reaction && REACTION_LABEL_KEY[v.reaction] ? (
                  <span
                    className={`ml-1 inline-block rounded-full px-1.5 py-0.5 text-[10px] ${REACTION_CLASS[v.reaction]}`}
                  >
                    {t(REACTION_LABEL_KEY[v.reaction])}
                    {v.reaction_note ? ` · ${v.reaction_note}` : ''}
                  </span>
                ) : null}
              </span>
              <details>
                <summary className="cursor-pointer list-none text-brand-goldText [&::-webkit-details-marker]:hidden">
                  {t('health.edit')}
                </summary>
                <form
                  action={updateVaccination}
                  className="mt-2 space-y-2 rounded-lg border border-black/5 bg-brand-bgSoft p-2"
                >
                  <input type="hidden" name="dogId" value={dogId} />
                  <input type="hidden" name="vaccId" value={v.id} />
                  <input
                    name="name"
                    required
                    defaultValue={v.name}
                    className="input"
                    placeholder={t('health.vacc.name.ph')}
                    list="vaccine-types"
                  />
                  <BrandField brand={v.brand} />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="label">{t('health.vacc.givenOn')}</label>
                      <input
                        type="date"
                        name="given_on"
                        defaultValue={v.given_on ?? ''}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="label">{t('health.vacc.nextDue')}</label>
                      <input
                        type="date"
                        name="next_due_on"
                        defaultValue={v.next_due_on ?? ''}
                        className="input"
                      />
                    </div>
                  </div>
                  <input
                    name="clinic"
                    defaultValue={v.clinic ?? ''}
                    className="input"
                    placeholder={t('health.vacc.clinic.ph')}
                  />
                  <ReactionFields reaction={v.reaction} reactionNote={v.reaction_note} />
                  <SubmitButton>{t('health.vacc.saveEdit')}</SubmitButton>
                </form>
              </details>
              <form action={deleteVaccination}>
                <input type="hidden" name="dogId" value={dogId} />
                <input type="hidden" name="vaccId" value={v.id} />
                <button type="submit" className="text-brand-muted hover:text-red-600">
                  {t('health.delete')}
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
      <details className="mt-2">
        <summary className="cursor-pointer text-xs text-brand-goldText">
          {t('health.vacc.addDose')}
        </summary>
        <RecordDoseForm dogId={dogId} name={name} />
      </details>
    </div>
  );
}

/** Pre-filled "record a new dose" form (vaccine name locked, 1-year default). */
function RecordDoseForm({ dogId, name }: { dogId: string; name: string }) {
  const t = getT();
  return (
    <ResetForm action={addVaccination} className="mt-2 space-y-2">
      <input type="hidden" name="dogId" value={dogId} />
      <input type="hidden" name="name" value={name} />
      <BrandField />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">{t('health.vacc.givenOn')}</label>
          <input type="date" name="given_on" defaultValue={isoToday()} className="input" />
        </div>
        <div>
          <label className="label">{t('health.vacc.nextDue')}</label>
          <input type="date" name="next_due_on" defaultValue={isoPlusYear()} className="input" />
        </div>
      </div>
      <input name="clinic" className="input" placeholder={t('health.vacc.clinic.ph')} />
      <ReactionFields />
      <p className="text-[11px] text-brand-muted">
        {t('health.vacc.boosterHint')}
      </p>
      <SubmitButton>{t('health.vacc.saveDose')}</SubmitButton>
    </ResetForm>
  );
}

/** One "เข็มถัดไป" reminder row for a vaccine that is due soon / overdue.
 *  Tapping "✓ ฉีดแล้ว" logs the new dose right here — no scrolling. */
function VaccineDueRow({
  v,
  days,
  dogId,
}: {
  v: Vaccination;
  days: number;
  dogId: string;
}) {
  const t = getT();
  const overdue = days < 0;
  const countdown =
    days === 0
      ? t('health.due.today')
      : overdue
        ? `${t('health.due.overduePre')}${Math.abs(days)}${t('health.due.overdueSuf')}`
        : `${t('health.due.inPre')}${days}${t('health.due.inSuf')}`;
  return (
    <details className="overflow-hidden rounded-2xl border border-black/5 bg-brand-bg/50">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            overdue ? 'bg-red-500/15' : 'bg-brand-gold/15'
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke={overdue ? '#c0392b' : '#9a6a00'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium text-brand-cream">{v.name}</div>
          <div className="truncate text-[11px] text-brand-muted">
            {fmtDate(v.next_due_on)} ·{' '}
            <span className={overdue ? 'text-[#c0392b]' : 'text-brand-goldText'}>{countdown}</span>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-brand-gold px-3 py-1.5 text-xs font-semibold text-brand-ink">
          {t('health.vacc.markDone')}
        </span>
      </summary>
      <div className="border-t border-black/5 px-3 py-2.5">
        <RecordDoseForm dogId={dogId} name={v.name} />
      </div>
    </details>
  );
}

function Measure({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-2xl bg-brand-card px-2 py-3.5 text-center text-brand-ink">
      <div className="text-sm font-semibold text-brand-ink/80">{label}</div>
      <div className="mt-1 text-2xl font-bold leading-none">
        {value ?? '–'}
        {value != null && (
          <span className="text-sm font-semibold text-brand-ink/60"> cm</span>
        )}
      </div>
    </div>
  );
}

function Chip({
  children,
  tone = 'default',
}: {
  children: React.ReactNode;
  tone?: 'default' | 'teal';
}) {
  if (tone === 'teal') {
    return (
      <span className="rounded-full bg-brand-teal/15 px-3 py-1 text-xs text-[#00848e]">
        {children}
      </span>
    );
  }
  return (
    <span className="rounded-full border border-white/[.06] bg-brand-bgSoft px-3 py-1 text-xs text-brand-cream">
      {children}
    </span>
  );
}

export default function HealthPassport({
  dog,
  weightLogs,
  vaccinations,
}: {
  dog: Dog;
  weightLogs: WeightLog[];
  vaccinations: Vaccination[];
}) {
  const t = getT();
  const der = dailyEnergy(dog.weight_kg, {
    activity: dog.activity_level,
    neutered: dog.neutered,
  });
  const age = ageText(ageYearsMonths(dog.birthdate), t);
  const hasMeasures =
    dog.chest_cm != null || dog.neck_cm != null || dog.muzzle_cm != null;
  const latestVacc = vaccinations[0] ?? null;
  // Reminders consider only the latest dose per vaccine, so logging a booster
  // rolls the reminder forward automatically.
  const latestDoses = latestPerName(vaccinations);
  const nextDue = nextDueVaccine(latestDoses);
  const dueSoon = dueSoonVaccines(latestDoses, 31);
  const vaccineGroups = groupByName(vaccinations);

  return (
    <section className="overflow-hidden rounded-card border border-black/5 bg-brand-bgSoft">
      {/* ── hero ─────────────────────────────────────────────── */}
      <div className="px-5 pb-5 pt-6 text-center">
        <div
          className="mx-auto rounded-full p-[4px]"
          style={{
            width: 132,
            height: 132,
            background: 'linear-gradient(135deg, #ffcb05, #00848e)',
          }}
        >
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-brand-bg">
            {dog.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={dog.photo_url}
                alt={dog.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-6xl">🐶</span>
            )}
          </div>
        </div>

        <h1 className="mt-3.5 text-2xl font-bold text-brand-cream">{dog.name}</h1>
        <p className="mt-0.5 text-sm text-brand-muted">
          {dog.breed || t('health.breed.unset')}
          {dog.sex && SEX_KEY[dog.sex] ? ` · ${t(SEX_KEY[dog.sex])}` : ''}
        </p>

        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {age && <Chip>{t('health.age')} {age}</Chip>}
          {dog.neutered === true && <Chip>{t('health.neutered.yes')}</Chip>}
          {dog.neutered === false && <Chip>{t('health.neutered.no')}</Chip>}
          {dog.microchip_no && <Chip tone="teal">{t('health.microchip')}</Chip>}
        </div>
      </div>

      <div className="space-y-5 px-5 pb-6">
        {/* ── weight + DER ──────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-black/5 bg-brand-bg/50 p-4">
            <div className="text-xs text-brand-muted">{t('health.weight')}</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-brand-goldText">
                {dog.weight_kg ?? '–'}
              </span>
              <span className="text-sm text-brand-muted">{t('health.kg')}</span>
            </div>
            <WeightTrend logs={weightLogs} />
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-black/5 bg-brand-bg/50 p-4 text-center">
            {der != null ? (
              <DerRing der={der} />
            ) : (
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full border border-dashed border-black/10 text-center text-[10px] text-brand-muted">
                {t('health.enterWeight')}
              </div>
            )}
            <div className="mt-2 text-sm font-semibold text-brand-cream">DER</div>
            <div className="text-xs text-brand-muted">{t('health.der.perDay')}</div>
            <div className="mt-0.5 text-[11px] text-brand-teal">
              {der != null ? t('health.der.fromWeight') : t('health.der.cannot')}
            </div>
          </div>
        </div>

        {/* ── measurements ──────────────────────────────────── */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[15px] font-semibold text-brand-cream">
              {t('health.measures')}{' '}
              <span className="text-xs font-normal text-brand-muted">
                {t('health.measures.hint')}
              </span>
            </span>
          </div>
          {hasMeasures ? (
            <div className="grid grid-cols-3 gap-2.5">
              <Measure label={t('health.chest')} value={dog.chest_cm} />
              <Measure label={t('health.neck')} value={dog.neck_cm} />
              <Measure label={t('health.muzzle')} value={dog.muzzle_cm} />
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-black/10 px-3 py-3 text-center text-xs text-brand-muted">
              {t('health.measures.empty')}
            </p>
          )}
        </div>

        {/* ── health ────────────────────────────────────────── */}
        <div>
          <div className="mb-3 text-[15px] font-semibold text-brand-cream">{t('health.health')}</div>
          <div className="space-y-2.5">
            {/* vaccines due within 31 days (incl. overdue) — show them all */}
            {dueSoon.length > 0 ? (
              dueSoon.map((x) => (
                <VaccineDueRow key={x.v.id} v={x.v} days={x.days} dogId={dog.id} />
              ))
            ) : nextDue ? (
              // nothing due this month — show the next one as a calm info row
              <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-brand-bg/50 px-3.5 py-3">
                <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-brand-green/15">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7ab648" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-brand-cream">
                    {t('health.vacc.complete')}
                  </div>
                  <div className="text-xs text-brand-muted">
                    {t('health.vacc.nextDue')} {nextDue.v.name} · {fmtDate(nextDue.v.next_due_on)}
                  </div>
                </div>
                <span className="shrink-0 text-xs text-brand-muted">{t('health.due.inPre')}{nextDue.days}{t('health.due.inSuf')}</span>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-brand-bg/50 px-3.5 py-3">
                <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-brand-green/15">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7ab648" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-brand-cream">
                    {latestVacc ? latestVacc.name : t('health.vacc')}
                  </div>
                  <div className="text-xs text-brand-muted">
                    {latestVacc
                      ? `${t('health.vacc.lastGiven')} ${fmtDate(latestVacc.given_on)}`
                      : t('health.vacc.noHistory')}
                  </div>
                </div>
              </div>
            )}

            {/* allergies */}
            <div className="flex gap-2.5">
              <div className="flex-1 rounded-2xl border border-black/5 bg-brand-bg/50 px-3.5 py-3">
                <div className="text-xs text-brand-muted">{t('health.foodAllergy')}</div>
                <div
                  className={`mt-0.5 text-[13px] font-medium ${
                    dog.food_allergies ? 'text-[#c0392b]' : 'text-brand-cream'
                  }`}
                >
                  {dog.food_allergies || t('health.none')}
                </div>
              </div>
              <div className="flex-1 rounded-2xl border border-black/5 bg-brand-bg/50 px-3.5 py-3">
                <div className="text-xs text-brand-muted">{t('health.drugAllergy')}</div>
                <div
                  className={`mt-0.5 text-[13px] font-medium ${
                    dog.drug_allergies ? 'text-[#c0392b]' : 'text-brand-cream'
                  }`}
                >
                  {dog.drug_allergies || t('health.none')}
                </div>
              </div>
            </div>
          </div>

          {/* manage vaccines, grouped by type with per-vaccine "ฉีดเพิ่ม" */}
          {vaccineGroups.length > 0 && (
            <details className="mt-2.5">
              <summary className="cursor-pointer text-sm text-brand-goldText">
                {t('health.vacc.viewAll')} ({vaccinations.length})
              </summary>
              <div className="mt-2 space-y-2">
                {vaccineGroups.map((g) => (
                  <VaccineGroup
                    key={g.name}
                    dogId={dog.id}
                    name={g.name}
                    doses={g.doses}
                  />
                ))}
              </div>
            </details>
          )}

          <details className="mt-2.5">
            <summary className="cursor-pointer text-sm text-brand-goldText">
              {t('health.vacc.add')}
            </summary>
            <ResetForm action={addVaccination} className="mt-3 space-y-2">
              <input type="hidden" name="dogId" value={dog.id} />
              <input
                name="name"
                required
                className="input"
                placeholder={t('health.vacc.name.phExample')}
                list="vaccine-types"
              />
              <BrandField />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">{t('health.vacc.givenOn')}</label>
                  <input type="date" name="given_on" className="input" />
                </div>
                <div>
                  <label className="label">{t('health.vacc.nextDue')}</label>
                  <input type="date" name="next_due_on" className="input" />
                </div>
              </div>
              <input name="clinic" className="input" placeholder={t('health.vacc.clinic.ph')} />
              <ReactionFields />
              <SubmitButton>{t('health.add')}</SubmitButton>
            </ResetForm>
          </details>

          {/* suggestions shared by all vaccine forms */}
          <datalist id="vaccine-types">
            {VACCINE_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
          <datalist id="vaccine-brands">
            {VACCINE_BRANDS.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>
        </div>

        {/* ── quick weight log ──────────────────────────────── */}
        <ResetForm action={logWeight} className="flex items-end gap-2">
          <input type="hidden" name="dogId" value={dog.id} />
          <div className="flex-1">
            <label className="label">{t('health.logWeightToday')}</label>
            <input
              name="weight_kg"
              type="number"
              step="0.1"
              min="0"
              className="input"
              placeholder={t('health.weight.ph')}
            />
          </div>
          <SubmitButton pendingText="…">{t('health.save')}</SubmitButton>
        </ResetForm>

        {/* ── full edit form ────────────────────────────────── */}
        <details>
          <summary className="cursor-pointer text-sm text-brand-goldText">
            {t('health.editAll')}
          </summary>
          <form action={saveDogHealth} className="mt-3 space-y-3">
            <input type="hidden" name="dogId" value={dog.id} />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('health.sex')}</label>
                <select name="sex" defaultValue={dog.sex ?? ''} className="input">
                  <option value="">{t('health.unset')}</option>
                  <option value="male">{t('health.sexOpt.male')}</option>
                  <option value="female">{t('health.sexOpt.female')}</option>
                </select>
              </div>
              <div>
                <label className="label">{t('health.birthdate')}</label>
                <input
                  type="date"
                  name="birthdate"
                  defaultValue={dog.birthdate ?? ''}
                  className="input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('health.neutered')}</label>
                <select
                  name="neutered"
                  defaultValue={dog.neutered == null ? '' : dog.neutered ? 'yes' : 'no'}
                  className="input"
                >
                  <option value="">{t('health.unset')}</option>
                  <option value="yes">{t('health.neutered.yes')}</option>
                  <option value="no">{t('health.neutered.no')}</option>
                </select>
              </div>
              <div>
                <label className="label">{t('health.activity')}</label>
                <select
                  name="activity_level"
                  defaultValue={dog.activity_level ?? ''}
                  className="input"
                >
                  <option value="">{t('health.activity.default')}</option>
                  {ACTIVITY_OPTIONS.map((a) => (
                    <option key={a} value={a}>
                      {t(ACTIVITY_LABEL_KEY[a])}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('health.weightKg')}</label>
                <input
                  name="weight_kg"
                  type="number"
                  step="0.1"
                  min="0"
                  defaultValue={dog.weight_kg ?? ''}
                  className="input"
                />
              </div>
              <div>
                <label className="label">{t('health.heightCm')}</label>
                <input
                  name="height_cm"
                  type="number"
                  step="0.1"
                  min="0"
                  defaultValue={dog.height_cm ?? ''}
                  className="input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('health.targetWeight')}</label>
                <input
                  name="target_weight_kg"
                  type="number"
                  step="0.1"
                  min="0"
                  defaultValue={dog.target_weight_kg ?? ''}
                  className="input"
                  placeholder={t('health.targetWeight.ph')}
                />
              </div>
              <div>
                <label className="label">{t('health.bcs')}</label>
                <select name="bcs" defaultValue={dog.bcs ?? ''} className="input">
                  <option value="">{t('health.unset')}</option>
                  <option value="1">{t('health.bcs.1')}</option>
                  <option value="2">2</option>
                  <option value="3">{t('health.bcs.3')}</option>
                  <option value="4">4</option>
                  <option value="5">{t('health.bcs.5')}</option>
                  <option value="6">6</option>
                  <option value="7">{t('health.bcs.7')}</option>
                  <option value="8">8</option>
                  <option value="9">{t('health.bcs.9')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">{t('health.measures.label')}</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  name="chest_cm"
                  type="number"
                  step="0.1"
                  min="0"
                  defaultValue={dog.chest_cm ?? ''}
                  className="input"
                  placeholder={t('health.chest')}
                />
                <input
                  name="neck_cm"
                  type="number"
                  step="0.1"
                  min="0"
                  defaultValue={dog.neck_cm ?? ''}
                  className="input"
                  placeholder={t('health.neck')}
                />
                <input
                  name="muzzle_cm"
                  type="number"
                  step="0.1"
                  min="0"
                  defaultValue={dog.muzzle_cm ?? ''}
                  className="input"
                  placeholder={t('health.muzzle')}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('health.foodAllergy')}</label>
                <input
                  name="food_allergies"
                  defaultValue={dog.food_allergies ?? ''}
                  className="input"
                  placeholder={t('health.foodAllergy.ph')}
                />
              </div>
              <div>
                <label className="label">{t('health.drugAllergy')}</label>
                <input
                  name="drug_allergies"
                  defaultValue={dog.drug_allergies ?? ''}
                  className="input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('health.microchipNo')}</label>
                <input
                  name="microchip_no"
                  defaultValue={dog.microchip_no ?? ''}
                  className="input"
                  inputMode="numeric"
                />
              </div>
              <div>
                <label className="label">{t('health.bmaReg')}</label>
                <input
                  name="bma_reg_no"
                  defaultValue={dog.bma_reg_no ?? ''}
                  className="input"
                />
              </div>
            </div>

            <SubmitButton pendingText={t('health.saving')}>{t('health.saveHealth')}</SubmitButton>
          </form>
        </details>
      </div>
    </section>
  );
}
