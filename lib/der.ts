// Daily Energy Requirement (DER) for dogs.
//
// RER (Resting Energy Requirement) = 70 × (bodyweight_kg ^ 0.75)
// DER = RER × life-stage / activity factor.
//
// Factors follow the common WSAVA / veterinary-nutrition table. They are a
// starting point for a healthy adult — a vet may adjust for individual dogs.

export type ActivityLevel =
  | 'weight_loss'
  | 'senior'
  | 'normal'
  | 'active'
  | 'working'
  | 'puppy';

/** Activity/life-stage → DER multiplier applied to RER. */
const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  weight_loss: 1.0,
  senior: 1.4,
  normal: 1.6, // neutered adult, normal activity
  active: 2.0,
  working: 3.0,
  puppy: 2.5, // < ~4 months ≈ 3.0; this is a mid estimate
};

// Stable dict keys (translated at the render site) instead of raw Thai labels.
export const ACTIVITY_LABEL_KEY: Record<ActivityLevel, string> = {
  weight_loss: 'nutri.activity.weight_loss',
  senior: 'nutri.activity.senior',
  normal: 'nutri.activity.normal',
  active: 'nutri.activity.active',
  working: 'nutri.activity.working',
  puppy: 'nutri.activity.puppy',
};

/** RER = 70 × weight^0.75. Returns kcal/day, or null for bad input. */
export function restingEnergy(weightKg: number | null | undefined): number | null {
  if (weightKg == null || !Number.isFinite(weightKg) || weightKg <= 0) return null;
  return 70 * Math.pow(weightKg, 0.75);
}

/** The DER multiplier applied to RER for the given activity / neuter state. */
export function activityFactor(
  opts: { activity?: ActivityLevel | null; neutered?: boolean | null } = {},
): number {
  if (opts.activity) return ACTIVITY_FACTOR[opts.activity];
  if (opts.neutered === false) return 1.8; // intact adult
  return ACTIVITY_FACTOR.normal; // 1.6, neutered/unknown adult
}

/**
 * DER in kcal/day. When `neutered` is known and no explicit activity level is
 * given, an intact adult gets a slightly higher factor (1.8 vs 1.6).
 */
export function dailyEnergy(
  weightKg: number | null | undefined,
  opts: { activity?: ActivityLevel | null; neutered?: boolean | null } = {},
): number | null {
  const rer = restingEnergy(weightKg);
  if (rer == null) return null;
  return Math.round(rer * activityFactor(opts));
}

/** Body Condition Score (1–9) → dict key for the label + tone for colouring. */
export function bcsStatus(
  bcs: number | null | undefined,
): { label: string; tone: 'low' | 'ideal' | 'high' } | null {
  if (bcs == null || !Number.isFinite(bcs)) return null;
  if (bcs <= 3) return { label: 'nutri.bcs.lean', tone: 'low' };
  if (bcs <= 5) return { label: 'nutri.bcs.ideal', tone: 'ideal' };
  if (bcs <= 6) return { label: 'nutri.bcs.chubby', tone: 'high' };
  return { label: 'nutri.bcs.fat', tone: 'high' };
}

/** Age in whole months from a birthdate (ISO string or Date). */
export function ageInMonths(
  birthdate: string | Date | null | undefined,
  now: Date = new Date(),
): number | null {
  if (!birthdate) return null;
  const b = typeof birthdate === 'string' ? new Date(birthdate) : birthdate;
  if (Number.isNaN(b.getTime())) return null;
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (now.getDate() < b.getDate()) months -= 1;
  return Math.max(0, months);
}

/** Age split into whole years + months, e.g. { years: 2, months: 3 }. The
 *  render site composes the label with translated unit words. */
export function ageYearsMonths(
  birthdate: string | Date | null | undefined,
): { years: number; months: number } | null {
  const m = ageInMonths(birthdate);
  if (m == null) return null;
  return { years: Math.floor(m / 12), months: m % 12 };
}
