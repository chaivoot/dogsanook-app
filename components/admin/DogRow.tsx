import Link from 'next/link';
import type { DogWithOwners, Profile } from '@/lib/types';
import { dogOwners } from '@/lib/types';
import DogAvatar from '@/components/DogAvatar';
import SubmitButton from '@/components/SubmitButton';
import ProfilePhotoUploader from '@/components/ProfilePhotoUploader';
import DeleteDogAdminButton from '@/components/admin/DeleteDogAdminButton';
import { addDogOwner, removeDogOwner, updateDogDetails } from '@/app/admin/actions';
import { getT, getLocale } from '@/lib/i18n-server';
import { fmtBangkokDateShort } from '@/lib/time';

export default function DogRow({
  dog,
  owners,
}: {
  dog: DogWithOwners;
  owners: Profile[];
}) {
  const t = getT();
  const locale = getLocale();
  const currentOwners = dogOwners(dog);
  const currentIds = new Set(currentOwners.map((o) => o.id));
  const addable = owners.filter((o) => !currentIds.has(o.id));

  return (
    <div className="dark-card">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <DogAvatar dog={dog} size={44} />
          <div className="min-w-0">
            <p className="flex items-center gap-2 truncate font-medium text-brand-cream">
              {dog.name}
              {dog.active_training && (
                <span className="shrink-0 rounded-full bg-brand-green/15 px-2 py-0.5 text-[11px] font-medium text-brand-green">
                  {t('admin.trainingBadge')}
                </span>
              )}
            </p>
            <p className="truncate text-xs text-brand-muted">
              {dog.breed || t('admin.unknownBreed')} ·{' '}
              {currentOwners.length
                ? `${t('admin.ownersLabel')}: ${currentOwners
                    .map((o) => o.display_name || o.id.slice(0, 6))
                    .join(', ')}`
                : t('admin.noOwner')}
            </p>
            <p className="truncate text-xs text-brand-muted">
              {t('admin.addedOn')} {fmtBangkokDateShort(dog.created_at, locale)}
            </p>
          </div>
        </div>
        <Link
          href={`/admin?tab=progress&dog=${dog.id}`}
          className="btn-gold shrink-0 px-4 py-2 text-sm"
        >
          {t('admin.manageGame')}
        </Link>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer text-sm text-brand-goldText">
          {t('admin.ownersEdit')}
        </summary>
        <div className="mt-3 space-y-4">
          {/* Owners (household can share a dog) */}
          <div>
            <label className="label">{t('admin.dogOwnersLabel')}</label>
            {currentOwners.length > 0 ? (
              <div className="mb-2 flex flex-wrap gap-2">
                {currentOwners.map((o) => (
                  <span
                    key={o.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal/15 px-3 py-1 text-sm text-brand-teal"
                  >
                    {o.display_name || o.id.slice(0, 6)}
                    <form action={removeDogOwner}>
                      <input type="hidden" name="dogId" value={dog.id} />
                      <input type="hidden" name="ownerId" value={o.id} />
                      <button
                        type="submit"
                        aria-label={t('admin.removeAria')}
                        className="text-brand-teal/70 hover:text-red-600"
                      >
                        ✕
                      </button>
                    </form>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mb-2 text-xs text-brand-muted">{t('admin.noOwner')}</p>
            )}

            <form action={addDogOwner} className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="dogId" value={dog.id} />
              <div className="flex-1">
                <select name="ownerId" defaultValue="" className="input" required>
                  <option value="" disabled>
                    {t('admin.selectPersonToAdd')}
                  </option>
                  {addable.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.display_name || o.id.slice(0, 8)}
                    </option>
                  ))}
                </select>
              </div>
              <SubmitButton className="btn-outline" pendingText={t('admin.addingPending')}>
                + {t('admin.addOwner')}
              </SubmitButton>
            </form>
            <p className="mt-1 text-xs text-brand-muted">
              {t('admin.addMultipleOwnersHint')}
            </p>
          </div>

          {/* Edit details */}
          <form action={updateDogDetails} className="space-y-3 border-t border-black/10 pt-4">
            <input type="hidden" name="dogId" value={dog.id} />
            <div>
              <label className="label">{t('admin.dogNameLabel')}</label>
              <input name="name" defaultValue={dog.name} required className="input" />
            </div>
            <div>
              <label className="label">{t('admin.breedLabel')}</label>
              <input name="breed" defaultValue={dog.breed ?? ''} className="input" list="dog-breeds" />
            </div>
            <div>
              <label className="label">{t('admin.notesLabel')}</label>
              <textarea
                name="notes"
                defaultValue={dog.notes ?? ''}
                rows={2}
                className="input"
              />
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="active_training"
                defaultChecked={dog.active_training}
              />
              <span className="text-sm text-brand-cream">{t('admin.activeTrainingLabel')}</span>
            </label>
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                name="training_only"
                defaultChecked={dog.training_only}
                className="mt-0.5"
              />
              <span className="text-sm text-brand-cream">
                {t('admin.trainingOnlyShortLabel')}
              </span>
            </label>
            <SubmitButton>{t('admin.save')}</SubmitButton>
          </form>

          {/* Profile photo */}
          <div className="border-t border-black/10 pt-4">
            <label className="label">{t('admin.dogPhotoLabel')}</label>
            <ProfilePhotoUploader dogId={dog.id} />
          </div>

          <div className="border-t border-black/10 pt-4">
            <p className="mb-2 text-xs text-brand-muted">{t('admin.dangerZone')}</p>
            <DeleteDogAdminButton dogId={dog.id} dogName={dog.name} />
          </div>
        </div>
      </details>
    </div>
  );
}
