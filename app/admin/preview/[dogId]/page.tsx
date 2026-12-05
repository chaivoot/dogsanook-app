import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { getT } from '@/lib/i18n-server';
import { getDogById, getDogProgress } from '@/lib/data';
import AppHeader from '@/components/AppHeader';
import DogAvatar from '@/components/DogAvatar';
import ProgressSummary from '@/components/games/ProgressSummary';
import Legend from '@/components/games/Legend';
import OwnerGameCard from '@/components/games/OwnerGameCard';
import PhotoGallery from '@/components/games/PhotoGallery';

/** Staff-only read-only preview of how an owner sees a dog's dashboard. */
export default async function OwnerPreviewPage({
  params,
}: {
  params: { dogId: string };
}) {
  const profile = await requireStaff();
  const t = getT();
  const dog = await getDogById(params.dogId);
  if (!dog) notFound();

  const { lessons, photos } = await getDogProgress(dog.id);
  const lessonList = lessons.map((l) => l.lesson);

  const photosByLesson = new Map<number, typeof photos>();
  const otherPhotos: typeof photos = [];
  for (const p of photos) {
    if (p.lesson_id == null) {
      otherPhotos.push(p);
    } else {
      const arr = photosByLesson.get(p.lesson_id) ?? [];
      arr.push(p);
      photosByLesson.set(p.lesson_id, arr);
    }
  }

  return (
    <div className="min-h-dvh">
      <AppHeader profile={profile} />

      <main className="mx-auto max-w-2xl px-5 py-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link
            href={`/admin?tab=progress&dog=${dog.id}`}
            className="text-sm text-brand-goldText"
          >
            ← {t('admin.backToManageGame')}
          </Link>
        </div>

        {/* Preview banner */}
        <div className="mb-5 rounded-card border border-brand-teal/30 bg-brand-teal/10 px-4 py-3 text-sm text-brand-cream">
          👁 {t('admin.previewViewing')}{' '}
          <span className="font-semibold">{t('admin.ownerPerspective')}</span>{' '}
          {t('admin.previewMiddle')}{' '}
          <span className="font-semibold">{dog.name}</span> {t('admin.previewSees')}
        </div>

        <div className="space-y-6">
          <section className="dark-card">
            <div className="flex items-center gap-4">
              <DogAvatar dog={dog} size={72} />
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold text-brand-cream">
                  {dog.name}
                </h1>
                {dog.breed && (
                  <p className="text-sm text-brand-muted">{dog.breed}</p>
                )}
              </div>
            </div>
            {dog.notes && (
              <p className="mt-3 rounded-xl bg-brand-bg/60 px-3 py-2 text-sm text-brand-muted">
                {dog.notes}
              </p>
            )}
          </section>

          <ProgressSummary lessons={lessons} />

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-brand-goldText">
              {t('admin.trackingSystem10')}
            </h2>
            <Legend />
            <div className="mt-3 space-y-3">
              {lessons.map((view) => (
                <OwnerGameCard
                  key={view.lesson.id}
                  dogId={dog.id}
                  view={view}
                  photos={photosByLesson.get(view.lesson.id) ?? []}
                  readOnly
                />
              ))}
            </div>
          </section>

          {otherPhotos.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-brand-cream">
                {t('admin.otherMedia')}
              </h2>
              <PhotoGallery photos={otherPhotos} lessons={lessonList} />
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
