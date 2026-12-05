'use client';

import { useFormStatus } from 'react-dom';
import { useT } from '@/components/LangProvider';

/**
 * Submit button that reflects the form's pending state — shows a "working"
 * label and disables itself while the server action runs, so a click always
 * gives immediate feedback.
 */
export default function SubmitButton({
  children,
  className = 'btn-gold',
  pendingText,
}: {
  children: React.ReactNode;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();
  const t = useT();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingText ?? t('misc.saving') : children}
    </button>
  );
}
