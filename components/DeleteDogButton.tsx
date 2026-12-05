'use client';

import { deleteDog } from '@/app/dashboard/actions';
import { useT } from '@/components/LangProvider';

/** Delete-dog button with a native confirmation to prevent accidental loss. */
export default function DeleteDogButton({
  dogId,
  dogName,
}: {
  dogId: string;
  dogName: string;
}) {
  const t = useT();
  return (
    <form
      action={deleteDog}
      onSubmit={(e) => {
        if (
          !window.confirm(
            `${t('misc.delDog.q1')}"${dogName}"${t('misc.delDog.q2')}\n${t('misc.delDog.q3')}`,
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="dogId" value={dogId} />
      <button
        type="submit"
        className="rounded-full border border-red-500/40 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-500/10"
      >
        {t('misc.delDog.btn')}
      </button>
    </form>
  );
}
