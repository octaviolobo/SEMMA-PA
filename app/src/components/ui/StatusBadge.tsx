import type { StatusProcesso, StatusCondicionante, Gravidade, StatusAuto } from '../../types';
import {
  STATUS_PROCESSO_LABELS, STATUS_CONDICIONANTE_LABELS,
  GRAVIDADE_LABELS,
} from '../../types';

export function StatusProcessoBadge({ status }: { status: StatusProcesso }) {
  return (
    <span className={`badge badge-status-${status}`}>
      {STATUS_PROCESSO_LABELS[status]}
    </span>
  );
}

export function CondicionanteBadge({ status }: { status: StatusCondicionante }) {
  return (
    <span className={`badge badge-cond-${status}`}>
      {STATUS_CONDICIONANTE_LABELS[status]}
    </span>
  );
}

export function GravidadeBadge({ gravidade }: { gravidade: Gravidade }) {
  return (
    <span className={`badge badge-grav-${gravidade}`}>
      {GRAVIDADE_LABELS[gravidade]}
    </span>
  );
}

export function StatusAutoBadge({ status }: { status: StatusAuto }) {
  const map: Record<StatusAuto, { label: string; bg: string }> = {
    aberto:        { label: 'Aberto',        bg: 'var(--color-danger)'  },
    em_andamento:  { label: 'Em Andamento',  bg: 'var(--color-warning)' },
    encerrado:     { label: 'Encerrado',     bg: '#94a3b8'              },
  };
  const { label, bg } = map[status];
  return <span className="badge" style={{ background: bg }}>{label}</span>;
}

export function DiasRestantesBadge({ dias }: { dias: number }) {
  let color = 'var(--color-success)';
  let label = `${dias}d restantes`;

  if (dias < 0)      { color = '#f97316'; label = `Vencida há ${Math.abs(dias)}d`; }
  else if (dias === 0) { color = 'var(--color-danger)'; label = 'Vence hoje'; }
  else if (dias <= 7)  { color = 'var(--color-danger)'; }
  else if (dias <= 15) { color = 'var(--color-warning)'; }

  return (
    <span className="badge badge-outline" style={{ borderColor: color, color }}>
      {label}
    </span>
  );
}
