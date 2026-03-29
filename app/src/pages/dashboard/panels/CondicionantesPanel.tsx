import { useState } from 'react';
import { formatDate } from '../../../data/mockData';
import type { Condicionante, StatusCondicionante, TipoCondicionante, UserRole } from '../../../types';
import { STATUS_CONDICIONANTE_LABELS, TIPO_CONDICIONANTE_LABELS } from '../../../types';
import { CondicionanteBadge, DiasRestantesBadge } from '../../../components/ui/StatusBadge';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { filtrarProcessosPorAcesso, podeAcessar } from '../../../utils/permissions';
import AcessoNegado from '../../../components/ui/AcessoNegado';

function getSemaforo(c: Condicionante): { cls: string; dot: string } {
  if (c.status === 'cumprida')    return { cls: 'cond-cumprida',   dot: 'semaforo-verde'   };
  if (c.status === 'descumprida') return { cls: 'cond-descumprida',dot: 'semaforo-vermelho' };
  if (c.diasRestantes < 0)        return { cls: 'cond-vencida',    dot: 'semaforo-laranja'  };
  if (c.diasRestantes <= 7)       return { cls: 'cond-urgente',    dot: 'semaforo-vermelho' };
  if (c.diasRestantes <= 15)      return { cls: 'cond-atencao',    dot: 'semaforo-amarelo'  };
  return                                 { cls: 'cond-ok',         dot: 'semaforo-verde'    };
}

const TIPO_COLORS: Record<TipoCondicionante, string> = {
  preventiva:    '#0284c7',
  obrigatoria:   '#7c3aed',
  compensatoria: '#059669',
};

type FilterStatus = StatusCondicionante | 'todas';

export default function CondicionantesPanel() {
  const { processos, getEmpresaById, marcarCumprida, descumprir } = useData();
  const { user } = useAuth();

  const role = (user?.role ?? 'protocolo') as UserRole;
  const userId = user?.id ?? '';

  if (!podeAcessar(role, 'condicionantes')) return <AcessoNegado />;

  const processosVisiveis = filtrarProcessosPorAcesso(processos, role, userId);

  const [filter, setFilter]   = useState<FilterStatus>('todas');
  const [busca, setBusca]     = useState('');
  const [triggerLoading, setTriggerLoading] = useState(false);
  const [triggerMsg, setTriggerMsg]         = useState('');
  const [toast, setToast]     = useState<{ title: string; msg: string } | null>(null);
  const [descumprirConfirm, setDescumprirConfirm] =
    useState<{ processoId: string; condId: string; descricao: string } | null>(null);

  const todas = processosVisiveis
    .flatMap(p => p.condicionantes.map(c => ({ ...c, processo: p })))
    .sort((a, b) => a.diasRestantes - b.diasRestantes);

  const porStatus = filter === 'todas' ? todas : todas.filter(c => c.status === filter);

  const termo = busca.trim().toLowerCase();
  const filtradas = termo === ''
    ? porStatus
    : porStatus.filter(c => {
        const empresa = getEmpresaById(c.processo.empresaId);
        return (
          c.descricao.toLowerCase().includes(termo) ||
          c.processo.numeroProtocolo.toLowerCase().includes(termo) ||
          (empresa?.razaoSocial.toLowerCase().includes(termo) ?? false) ||
          TIPO_CONDICIONANTE_LABELS[c.tipo].toLowerCase().includes(termo)
        );
      });

  const counts: Record<StatusCondicionante, number> = { pendente: 0, cumprida: 0, vencida: 0, descumprida: 0 };
  todas.forEach(c => { counts[c.status]++; });

  const showToast = (title: string, msg: string) => {
    setToast({ title, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const handleTrigger = async () => {
    setTriggerLoading(true);
    setTriggerMsg('');
    await new Promise(r => setTimeout(r, 1500));
    const vencendo = todas.filter(c => c.status === 'pendente' && [15, 7, 1].includes(c.diasRestantes));
    setTriggerMsg(
      vencendo.length > 0
        ? `✅ ${vencendo.length} alerta(s) disparado(s). Verifique o Mailtrap e as Notificações.`
        : '✅ Cron executado. Nenhum marco de alerta atingido hoje.'
    );
    setTriggerLoading(false);
  };

  const handleDescumprir = () => {
    if (!descumprirConfirm) return;
    descumprir(descumprirConfirm.processoId, descumprirConfirm.condId);
    setDescumprirConfirm(null);
    showToast('Escalada automática executada', 'Processo movido para Fiscalização. Fiscal notificado.');
  };

  return (
    <div className="condicionantes-panel">

      {/* Trigger bar */}
      <div className="trigger-bar">
        <p>
          <strong>Simulação do Cron Diário</strong> — verifica marcos 15d / 7d / 1d e dispara alertas
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {triggerMsg && <span style={{ fontSize: 13, color: '#166534' }}>{triggerMsg}</span>}
          <button className="btn-trigger" onClick={handleTrigger} disabled={triggerLoading}>
            {triggerLoading ? '⏳ Verificando...' : '▶ Disparar Verificação'}
          </button>
        </div>
      </div>

      {/* Busca + filtros */}
      <div className="panel-toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por empresa, protocolo, descrição ou tipo..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            style={{ flex: 1, maxWidth: 460 }}
          />
          {busca && <button className="btn btn-outline btn-sm" onClick={() => setBusca('')}>✕</button>}
        </div>
        <div className="toolbar-left" style={{ flexWrap: 'wrap', gap: 8 }}>
          {(['todas', 'pendente', 'vencida', 'descumprida', 'cumprida'] as FilterStatus[]).map(f => (
            <button
              key={f}
              className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'} btn-sm`}
              onClick={() => setFilter(f)}
            >
              {f === 'todas'
                ? `Todas (${todas.length})`
                : `${STATUS_CONDICIONANTE_LABELS[f as StatusCondicionante]} (${counts[f as StatusCondicionante]})`}
            </button>
          ))}
        </div>
      </div>

      {termo !== '' && (
        <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>
          {filtradas.length === 0
            ? 'Nenhum resultado.'
            : `${filtradas.length} condicionante(s) para "${busca}"`}
        </p>
      )}

      {/* Lista */}
      {filtradas.length === 0 ? (
        <div className="panel-card"><p className="empty-text">Nenhuma condicionante encontrada.</p></div>
      ) : (
        filtradas.map(c => {
          const { cls, dot } = getSemaforo(c);
          const empresa = getEmpresaById(c.processo.empresaId);
          return (
            <div key={c.id} className={`cond-card ${cls}`}>
              <div className={`semaforo ${dot}`} />
              <div className="cond-info">
                <div className="cond-descricao">{c.descricao}</div>
                <div className="cond-meta">
                  <span>{empresa?.razaoSocial}</span>
                  <span>{c.processo.numeroProtocolo}</span>
                  <span>Prazo: {formatDate(c.prazo)}</span>
                  {c.responsavel && <span>Resp.: {c.responsavel}</span>}
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 4,
                    background: TIPO_COLORS[c.tipo] + '18', color: TIPO_COLORS[c.tipo],
                    border: `1px solid ${TIPO_COLORS[c.tipo]}40`,
                  }}>
                    {TIPO_CONDICIONANTE_LABELS[c.tipo]}
                  </span>
                </div>
              </div>
              <DiasRestantesBadge dias={c.diasRestantes} />
              <CondicionanteBadge status={c.status} />

              {c.status === 'pendente' && (
                <div className="cond-actions">
                  <button
                    className="btn btn-sm btn-outline"
                    style={{ borderColor: 'var(--color-success)', color: 'var(--color-success)' }}
                    onClick={() => {
                      marcarCumprida(c.processoId, c.id);
                      showToast('Condicionante cumprida', c.descricao);
                    }}
                  >
                    ✓ Cumprida
                  </button>
                  <button
                    className="btn btn-sm btn-outline"
                    style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                    onClick={() => setDescumprirConfirm({ processoId: c.processoId, condId: c.id, descricao: c.descricao })}
                  >
                    ✗ Descumprida
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Modal descumprir */}
      {descumprirConfirm && (
        <div className="modal-overlay" onClick={() => setDescumprirConfirm(null)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirmar Descumprimento</h2>
              <button className="modal-close" onClick={() => setDescumprirConfirm(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-danger" style={{ marginBottom: 16 }}>
                <strong>Atenção:</strong> Esta ação escalará o processo para <strong>Fiscalização</strong> automaticamente e notificará o fiscal responsável.
              </div>
              <p style={{ marginBottom: 16, fontSize: 14 }}>
                Condicionante: <strong>{descumprirConfirm.descricao}</strong>
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setDescumprirConfirm(null)}>Cancelar</button>
                <button
                  className="btn btn-primary"
                  style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}
                  onClick={handleDescumprir}
                >
                  Confirmar Descumprimento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast-escalada">
          <strong>⚡ {toast.title}</strong>
          <p>{toast.msg}</p>
        </div>
      )}
    </div>
  );
}
