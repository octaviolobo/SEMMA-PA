import { useState, useRef, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../data/mockData';

export default function TopBar({ title }: { title: string }) {
  const { notificacoes, markNotificacaoLida, markAllLidas } = useData();
  const notifications = notificacoes;
  const unreadCount = notificacoes.filter(n => !n.lida).length;
  const markAsRead = markNotificacaoLida;
  const markAllAsRead = markAllLidas;
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleNotificationClick = (notId: string, processoId?: string) => {
    markAsRead(notId);
    setShowDropdown(false);
    if (processoId) {
      navigate('/dashboard/processos');
    }
  };

  return (
    <header className="topbar">
      <h1 className="topbar-title">{title}</h1>

      <div className="topbar-actions">
        <div className="notification-wrapper" ref={dropdownRef}>
          <button
            className={`notification-bell ${unreadCount > 0 ? 'has-unread' : ''}`}
            onClick={() => setShowDropdown(!showDropdown)}
          >
            🔔
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </button>

          {showDropdown && (
            <div className="notification-dropdown">
              <div className="notification-dropdown-header">
                <strong>Notificações</strong>
                {unreadCount > 0 && (
                  <button className="mark-all-read" onClick={markAllAsRead}>
                    Marcar todas como lidas
                  </button>
                )}
              </div>
              <div className="notification-dropdown-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty">Nenhuma notificação</div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      className={`notification-item ${!n.lida ? 'unread' : ''} ${n.urgente ? 'urgent' : ''}`}
                      onClick={() => handleNotificationClick(n.id, n.processoId)}
                    >
                      <div className="notification-item-title">
                        {n.urgente && <span className="urgent-dot" />}
                        {n.titulo}
                      </div>
                      <div className="notification-item-msg">{n.mensagem}</div>
                      <div className="notification-item-date">{formatDate(n.dataGeracao)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
