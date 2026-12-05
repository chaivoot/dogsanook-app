'use client';

import { deleteDogAsAdmin } from '@/app/admin/actions';
import { useT } from '@/components/LangProvider';

/** Staff delete-dog button with a native confirmation. */
export default function DeleteDogAdminButton({
  dogId,
  dogName,
}: {
  dogId: string;
  dogName: string;
}) {
  const t = useT();
  return (
    <form
      action={deleteDogAsAdmin}
      onSubmit={(e) => {
        if (
          !window.confirm(
            `${t('admin.deleteConfirmLine1a')} "${dogName}" ${t('admin.deleteConfirmLine1b')}\n${t('admin.deleteConfirmLine2')}`,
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
        {t('admin.deleteThisDog')}
      </button>
    </form>
  );
}
