'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { STORAGE_BUCKET } from '@/lib/types';
import { createMediaUploadUrl, recordSessionMedia } from '@/app/_actions/media';
import { useT } from '@/components/LangProvider';

/**
 * Uploads a photo or video straight from the browser to Supabase Storage
 * (via a signed URL), then records it. Bypasses the serverless body limit, so
 * large phone photos and video clips work.
 */
export default function MediaUploader({
  dogId,
  lessonId = null,
  lessons,
  withCaption = false,
  label,
}: {
  dogId: string;
  lessonId?: number | null;
  lessons?: { id: number; name_th: string }[];
  withCaption?: boolean;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [lesson, setLesson] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const t = useT();
  const resolvedLabel = label ?? t('misc.upload.label');

  const chosenLessonId = lessons
    ? lesson
      ? Number(lesson)
      : null
    : lessonId;

  const MAX_MB = 50;

  async function handleFile(file: File) {
    setErr(null);

    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > MAX_MB) {
      setErr(
        `${t('misc.upload.tooBigPre')} (${sizeMb.toFixed(0)}MB) · ${t('misc.upload.max')} ~${MAX_MB}MB — ${t('misc.upload.tooBigTip')}`,
      );
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setBusy(true);
    try {
      const ext = file.name.split('.').pop() || 'bin';
      const signed = await createMediaUploadUrl({ dogId, ext });
      if ('error' in signed) throw new Error(signed.error);

      const supabase = createClient();
      const { error: upErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .uploadToSignedUrl(signed.path, signed.token, file, {
          contentType: file.type || undefined,
        });
      if (upErr) throw upErr;

      const mediaType = file.type.startsWith('video') ? 'video' : 'image';
      const rec = await recordSessionMedia({
        dogId,
        lessonId: chosenLessonId,
        path: signed.path,
        mediaType,
        caption: withCaption ? caption : null,
      });
      if ('error' in rec) throw new Error(rec.error);

      setCaption('');
      if (inputRef.current) inputRef.current.value = '';
      router.refresh();
    } catch {
      setErr(t('misc.upload.failBig'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      {lessons && (
        <select
          value={lesson}
          onChange={(e) => setLesson(e.target.value)}
          className="input"
        >
          <option value="">{t('misc.upload.noGame')}</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {String(l.id).padStart(2, '0')} · {l.name_th}
            </option>
          ))}
        </select>
      )}
      {withCaption && (
        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={t('misc.upload.caption.ph')}
          className="input"
        />
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        disabled={busy}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
        className="block w-full text-sm text-brand-mutedInk file:mr-3 file:rounded-full file:border-0 file:bg-brand-blue file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white disabled:opacity-60"
      />
      {busy && <p className="text-xs text-brand-blue">{t('misc.upload.busy')}</p>}
      {err && <p className="text-xs text-red-600">{err}</p>}
      {!busy && !err && (
        <p className="text-xs text-brand-mutedInk">{resolvedLabel} · {t('misc.upload.supportsVideo')}</p>
      )}
    </div>
  );
}
