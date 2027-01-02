import Link from 'next/link';
import { getT, getLocale } from '@/lib/i18n-server';
import { fmtBangkokDateShort, fmtBangkokTime } from '@/lib/time';
import SubmitButton from '@/components/SubmitButton';
import { saveLineSettings, toggleThreadAi, markThreadHandled } from '@/app/admin/line-actions';
import type { LineSettings, LineThread, LineMessage } from '@/lib/types';

function bangkokHour(): number {
  const h = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    hour: '2-digit',
    hour12: false,
  }).format(new Date());
  const n = Number(h);
  return n === 24 ? 0 : n;
}

function inWindow(h: number, start: number, end: number): boolean {
  if (start === end) return true;
  if (start < end) return h >= start && h < end;
  return h >= start || h < end;
}

export default function LineChatManager({
  settings,
  threads,
  selected,
  messages,
  configured,
  base,
}: {
  settings: LineSettings | null;
  threads: LineThread[];
  selected: LineThread | null;
  messages: LineMessage[];
  configured: boolean;
  base: string; // "/admin?tab=line"
}) {
  const t = getT();
  const locale = getLocale();
  const s = settings;
  const aiActiveNow =
    !!s?.ai_enabled && inWindow(bangkokHour(), s.active_start_hour, s.active_end_hour);

  const hh = (n: number) => String(n).padStart(2, '0') + ':00';

  return (
    <section className="space-y-5">
      {!configured && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700">
          {t('chat.notConfigured')}
        </p>
      )}

      {/* Settings */}
      <form action={saveLineSettings} className="dark-card space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-brand-cream">{t('chat.settings')}</p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              aiActiveNow
                ? 'bg-brand-green/15 text-brand-green'
                : 'bg-black/10 text-brand-muted'
            }`}
          >
            {aiActiveNow ? t('chat.activeNow') : t('chat.idleNow')}
          </span>
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" name="ai_enabled" defaultChecked={s?.ai_enabled ?? false} />
          <span className="text-sm text-brand-cream">{t('chat.masterSwitch')}</span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label">{t('chat.startHour')}</label>
            <select name="active_start_hour" defaultValue={s?.active_start_hour ?? 0} className="input">
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>
                  {hh(i)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t('chat.endHour')}</label>
            <select name="active_end_hour" defaultValue={s?.active_end_hour ?? 10} className="input">
              {Array.from({ length: 25 }, (_, i) => (
                <option key={i} value={i}>
                  {hh(i)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-xs text-brand-muted">{t('chat.windowHint')}</p>

        <div>
          <label className="label">{t('chat.delay')}</label>
          <input
            type="number"
            name="delay_minutes"
            min={0}
            max={120}
            defaultValue={s?.delay_minutes ?? 5}
            className="input"
          />
        </div>

        <div>
          <label className="label">{t('chat.persona')}</label>
          <textarea
            name="system_prompt"
            rows={3}
            defaultValue={s?.system_prompt ?? ''}
            placeholder={t('chat.persona.ph')}
            className="input"
          />
        </div>

        <SubmitButton pendingText={t('chat.saving')}>{t('chat.save')}</SubmitButton>
      </form>

      {/* Threads + selected conversation */}
      <div>
        <h3 className="mb-2 text-lg font-bold text-brand-goldText">{t('chat.conversations')}</h3>
        {threads.length === 0 ? (
          <p className="text-sm text-brand-muted">{t('chat.noneYet')}</p>
        ) : (
          <div className="space-y-2">
            {threads.map((th) => {
              const waiting =
                !!th.last_inbound_at &&
                (!th.last_ai_at || th.last_inbound_at > th.last_ai_at);
              const isSel = selected?.line_user_id === th.line_user_id;
              return (
                <div
                  key={th.line_user_id}
                  className={`rounded-xl border px-3 py-2.5 ${
                    isSel ? 'border-brand-gold bg-brand-gold/10' : 'border-black/5 bg-brand-bgSoft'
                  }`}
                >
                  <Link href={`${base}&lt=${encodeURIComponent(th.line_user_id)}`} className="block">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-brand-cream">
                        {th.display_name || th.line_user_id.slice(0, 8)}
                        {!th.ai_enabled && (
                          <span className="ml-2 rounded-full bg-black/10 px-2 py-0.5 text-[10px] text-brand-muted">
                            {t('chat.aiOff')}
                          </span>
                        )}
                        {waiting && (
                          <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-700">
                            {t('chat.waiting')}
                          </span>
                        )}
                      </span>
                      {th.last_inbound_at && (
                        <span className="shrink-0 text-[10px] text-brand-muted">
                          {fmtBangkokTime(th.last_inbound_at, locale)}
                        </span>
                      )}
                    </div>
                    {th.last_text && (
                      <p className="truncate text-xs text-brand-muted">{th.last_text}</p>
                    )}
                  </Link>

                  {isSel && (
                    <div className="mt-3 border-t border-black/10 pt-3">
                      <div className="space-y-2">
                        {messages.map((m) => (
                          <div
                            key={m.id}
                            className={`flex ${m.role === 'ai' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[80%] rounded-2xl px-3 py-1.5 text-sm ${
                                m.role === 'ai'
                                  ? 'bg-brand-teal/15 text-brand-cream'
                                  : 'bg-black/5 text-brand-cream'
                              }`}
                            >
                              {m.text}
                              <span className="mt-0.5 block text-[10px] text-brand-muted">
                                {m.role === 'ai' ? '🤖 AI · ' : ''}
                                {fmtBangkokDateShort(m.created_at, locale)}{' '}
                                {fmtBangkokTime(m.created_at, locale)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <form action={toggleThreadAi}>
                          <input type="hidden" name="lineUserId" value={th.line_user_id} />
                          <input
                            type="hidden"
                            name="enabled"
                            value={(!th.ai_enabled).toString()}
                          />
                          <button
                            type="submit"
                            className="rounded-full border border-black/15 px-3 py-1 text-xs font-medium text-brand-cream hover:bg-black/5"
                          >
                            {th.ai_enabled ? t('chat.turnAiOff') : t('chat.turnAiOn')}
                          </button>
                        </form>
                        {waiting && (
                          <form action={markThreadHandled}>
                            <input type="hidden" name="lineUserId" value={th.line_user_id} />
                            <button
                              type="submit"
                              className="rounded-full border border-brand-teal/40 px-3 py-1 text-xs font-medium text-brand-teal hover:bg-brand-teal/10"
                            >
                              {t('chat.handled')}
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
