import { formatDate } from '../../../data/mockData';
import type { TipoNotificacao } from '../../../types';
import { useData } from '../../../context/DataContext';

const TIPO_ICON: Record<TipoNotificacao, string> = {
  condicionante_vencendo:    '⏰',
  condicionante_descumprida: '🚨',
  escalada_fiscalizacao:     '⚡',
  licenca_vencendo:          '📋',
  auto_lavrado:              '⚖️',
  geral:                     'ℹ️',
};

const TIPO_LABEL: Record<TipoNotificacao, string> = {
  condicionante_vencendo:    'Condicionante Vencendo',
  condicionante_descumprida: 'Condicionante Descumprida',
  escalada_fiscalizacao:     'Escalada para Fiscalização',
  licenca_vencendo:          'Licença Vencendo',
  auto_lavrado:              'Auto Lavrado',
  geral:                     'Geral',
};

export default function NotificacoesPanel() {
  const { notificacoes, markNotificacaoLida, markAllLidas } = useData();
  const unread = notificacoes.filter(n => !n.lida).length;

  return (
    <div className="notificacoes-panel">
      <div className="panel-card">
        <div className="notif-header">
          <h3>Central de Notificações</h3>
          {unread > 0 && (
            <button className="btn btn-outline btn-sm" onClick={markAllLidas}>
              Marcar todas como lidas ({unread})
            </button>
          )}
        </div>

        <div className="notif-list">
          {notificacoes.map(n => (
            <div
              key={n.id}
              className={`notif-card ${!n.lida ? 'unread' : ''} ${n.urgente ? 'urgent' : ''}`}
              onClick={() => markNotificacaoLida(n.id)}
            >
              <div className="notif-icon">{TIPO_ICON[n.tipo]}</div>
              <div className="notif-content">
                <div className="notif-title-row">
                  <strong>{n.titulo}</strong>
                  <span className="notif-tipo-badge">{TIPO_LABEL[n.tipo]}</span>
                  {n.urgente && (
                    <span className="badge" style={{ background: 'var(--color-danger)' }}>Urgente</span>
                  )}
                </div>
                <p>{n.mensagem}</p>
                <div className="notif-meta">
                  <span>Gerada em: {formatDate(n.dataGeracao)}</span>
                  {n.numeroProtocolo && <span>Processo: {n.numeroProtocolo}</span>}
                </div>
              </div>
              {!n.lida && <div className="notif-unread-dot" />}
            </div>
          ))}
          {notificacoes.length === 0 && (
            <div className="notification-empty">Nenhuma notificação.</div>
          )}
        </div>
      </div>
    </div>
  );
}
