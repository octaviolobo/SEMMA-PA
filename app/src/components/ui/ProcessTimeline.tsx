import { STATUS_PROCESSO_ORDER, STATUS_PROCESSO_LABELS, type StatusProcesso } from '../../types';

interface Props {
  statusAtual: StatusProcesso;
}

const DISPLAY_PHASES: StatusProcesso[] = [
  'protocolo', 'analise', 'vistoria', 'aprovacao', 'monitoramento', 'fiscalizacao',
];

export default function ProcessTimeline({ statusAtual }: Props) {
  const currentIndex = STATUS_PROCESSO_ORDER.indexOf(statusAtual);

  return (
    <div className="process-timeline">
      {DISPLAY_PHASES.map((fase, i) => {
        const faseIndex = STATUS_PROCESSO_ORDER.indexOf(fase);
        const isCompleted = faseIndex < currentIndex;
        const isCurrent = fase === statusAtual;

        let className = 'timeline-step';
        if (isCompleted) className += ' completed';
        if (isCurrent) className += ' current';
        if (!isCompleted && !isCurrent) className += ' future';

        return (
          <div key={fase} className={className}>
            <div className="timeline-dot">
              {isCompleted ? '✓' : i + 1}
            </div>
            <div className="timeline-label">{STATUS_PROCESSO_LABELS[fase]}</div>
            {i < DISPLAY_PHASES.length - 1 && <div className="timeline-connector" />}
          </div>
        );
      })}
    </div>
  );
}
