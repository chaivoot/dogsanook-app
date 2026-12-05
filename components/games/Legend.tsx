import { getT } from '@/lib/i18n-server';
import { CheckDot } from './StatusPieces';

/** The three-status legend shown above the game list on /mommam. */
export default function Legend() {
  const t = getT();
  return (
    <div className="flex flex-wrap gap-2">
      <span className="status-badge bg-brand-gold/15 text-brand-goldText">
        <CheckDot tone="gold" /> {t('game.legend.taught')}
      </span>
      <span className="status-badge bg-brand-gold/15 text-brand-goldText">
        <CheckDot tone="gold" /> {t('game.legend.canDo')}
      </span>
      <span className="status-badge bg-brand-blue/15 text-brand-blue">
        <CheckDot tone="blue" /> {t('game.legend.ownerPracticed')}
      </span>
    </div>
  );
}
