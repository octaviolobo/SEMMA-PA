import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatDate, mockUsuarios } from '../../../data/mockData';
import { STATUS_PROCESSO_LABELS, STATUS_PROCESSO_ORDER } from '../../../types';
import { StatusProcessoBadge, CondicionanteBadge, DiasRestantesBadge } from '../../../components/ui/StatusBadge';
import { useData } from '../../../context/DataContext';

export default function HomePanel() {
  const { processos, autos, notificacoes, getEmpresaById } = useData();
  const navigate = useNavigate();

  // Stats
  const totalProcessos = processos.length;
  const emMonitoramento = processos.filter(p => p.statusAtual === 'monitoramento').length;
  const emFiscalizacao  = processos.filter(p => p.statusAtual === 'fiscalizacao').length;

  const todasCondicionantes = processos.flatMap(p => p.condicionantes);
  const condVencendo = todasCondicionantes.filter(c =>
    c.status === 'pendente' && c.diasRestantes >= 0 && c.diasRestantes <= 15
  ).length;
  const condDescumpridas = todasCondicionantes.filter(c => c.status === 'descumprida').length;

  const totalMultas = autos
    .filter(a => a.status !== 'encerrado')
    .reduce((s, a) => s + a.valorMulta, 0);

  const unread = notificacoes.filter(n => !n.lida).length;

  // Distribuição por status
  const statusCount: Partial<Record<string, number>> = {};
  processos.forEach(p => {
    statusCount[p.statusAtual] = (statusCount[p.statusAtual] || 0) + 1;
  });

  // Condicionantes críticas (vencendo ≤ 15d ou descumpridas)
  const criticas = processos
    .flatMap(p => p.condicionantes.map(c => ({ ...c, processo: p })))
    .filter(c => (c.status === 'pendente' && c.diasRestantes <= 15) || c.status === 'descumprida')
    .sort((a, b) => a.diasRestantes - b.diasRestantes)
    .slice(0, 6);

  // Atividade recente
  const atividades = processos
    .flatMap(p => p.historico.map(h => ({ ...h, processo: p })))
    .sort((a, b) => b.data.localeCompare(a.data))
    .slice(0, 6);

  return (
    <div className="home-panel">
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card stat-card-primary">
          <div className="stat-number">{totalProcessos}</div>
          <div className="stat-label">Processos Ativos</div>
        </div>
        <div className="stat-card stat-card-info">
          <div className="stat-number">{emMonitoramento}</div>
          <div className="stat-label">Em Monitoramento</div>
        </div>
        <div className="stat-card stat-card-warning" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard/condicionantes')}>
          <div className="stat-number">{condVencendo}</div>
          <div className="stat-label">Condicionantes Vencendo</div>
        </div>
        <div className="stat-card stat-card-danger" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard/fiscalizacao')}>
          <div className="stat-number">{emFiscalizacao + condDescumpridas}</div>
          <div className="stat-label">Requerem Fiscalização</div>
        </div>
        <div className="stat-card stat-card-danger">
          <div className="stat-number" style={{ fontSize: 18 }}>{formatCurrency(totalMultas)}</div>
          <div className="stat-label">Multas em Aberto</div>
        </div>
        <div className="stat-card stat-card-info" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard/notificacoes')}>
          <div className="stat-number">{unread}</div>
          <div className="stat-label">Notificações Não Lidas</div>
        </div>
      </div>

      <div className="home-grid">
        {/* Distribuição por status */}
        <div className="panel-card">
          <h3>Processos por Status</h3>
          <div className="phase-list">
            {STATUS_PROCESSO_ORDER.filter(s => statusCount[s]).map(s => (
              <div key={s} className="phase-row">
                <StatusProcessoBadge status={s} />
                <div className="phase-bar-wrapper">
                  <div
                    className="phase-bar"
                    style={{ width: `${((statusCount[s] || 0) / totalProcessos) * 100}%` }}
                  />
                </div>
                <span className="phase-count">{statusCount[s]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Condicionantes críticas */}
        <div className="panel-card">
          <h3>Condicionantes Críticas</h3>
          {criticas.length === 0 ? (
            <p className="empty-text">Nenhuma condicionante crítica.</p>
          ) : (
            criticas.map(c => {
              const empresa = getEmpresaById(c.processo.empresaId);
              return (
                <div key={c.id} className="deadline-item">
                  <div className="deadline-info">
                    <strong style={{ fontSize: 13 }}>{c.descricao.slice(0, 50)}{c.descricao.length > 50 ? '…' : ''}</strong>
                    <span className="text-muted">{empresa?.razaoSocial}</span>
                  </div>
                  <div className="deadline-meta">
                    <CondicionanteBadge status={c.status} />
                    <DiasRestantesBadge dias={c.diasRestantes} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Atividade recente */}
        <div className="panel-card panel-card-wide">
          <h3>Atividade Recente</h3>
          <div className="activity-list">
            {atividades.map((evt, i) => {
              const empresa = getEmpresaById(evt.processo.empresaId);
              const responsavel = mockUsuarios.find(u => u.id === evt.processo.responsavelId);
              return (
                <div key={i} className="activity-item">
                  <div className="activity-dot" />
                  <div className="activity-content">
                    <div className="activity-header">
                      <strong>{evt.processo.numeroProtocolo}</strong>
                      <span className="text-muted">{empresa?.razaoSocial}</span>
                      <StatusProcessoBadge status={evt.status} />
                    </div>
                    {evt.observacao && <p>{evt.observacao}</p>}
                    <span className="activity-date">
                      {formatDate(evt.data)} · {evt.usuario || responsavel?.nome}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
