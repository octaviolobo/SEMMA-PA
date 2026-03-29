import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { NAV_POR_ROLE, type NavItem } from '../../utils/permissions';
import type { UserRole } from '../../types';

const ROLE_LABELS: Record<UserRole, string> = {
  admin:     'Administrador',
  gestor:    'Gestor',
  tecnico:   'Técnico Ambiental',
  fiscal:    'Fiscal Ambiental',
  protocolo: 'Protocolo',
};

const ROLE_COLORS: Record<UserRole, string> = {
  admin:     '#dc2626',
  gestor:    '#7c3aed',
  tecnico:   '#0284c7',
  fiscal:    '#d97706',
  protocolo: '#059669',
};

interface LinkDef {
  item: NavItem;
  to: string;
  label: string;
  icon: string;
  badge?: number;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { notificacoes } = useData();
  const navigate = useNavigate();

  const unread = notificacoes.filter(n => !n.lida).length;
  const role = user?.role as UserRole | undefined;

  const handleLogout = () => { logout(); navigate('/login'); };

  const allLinks: LinkDef[] = [
    { item: 'dashboard',      to: '/dashboard',                label: 'Dashboard',             icon: '📊' },
    { item: 'processos',      to: '/dashboard/processos',      label: 'Processos',             icon: '📋' },
    { item: 'condicionantes', to: '/dashboard/condicionantes', label: 'Condicionantes',        icon: '⏱️' },
    { item: 'fiscalizacao',   to: '/dashboard/fiscalizacao',   label: 'Fiscalização',          icon: '⚖️' },
    { item: 'ficha',          to: '/dashboard/ficha',          label: 'Ficha do Contribuinte', icon: '🔍' },
    { item: 'notificacoes',   to: '/dashboard/notificacoes',   label: 'Notificações',          icon: '🔔', badge: unread },
  ];

  const allowed = role ? NAV_POR_ROLE[role] : [];
  const visibleLinks = allLinks.filter(l => allowed.includes(l.item));

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">SEMMA</div>
        <div className="sidebar-subtitle">Parauapebas · Gestão Ambiental</div>
      </div>

      <nav className="sidebar-nav">
        {visibleLinks.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.item === 'dashboard'}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-link-icon">{link.icon}</span>
            <span>{link.label}</span>
            {link.badge ? <span className="sidebar-badge">{link.badge}</span> : null}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar" style={{ background: role ? ROLE_COLORS[role] : undefined }}>
            {user?.nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.nome}</div>
            <div className="sidebar-user-role" style={{ color: role ? ROLE_COLORS[role] : undefined }}>
              {role ? ROLE_LABELS[role] : ''}
            </div>
          </div>
        </div>
        <button className="sidebar-logout" onClick={handleLogout}>Sair</button>
      </div>
    </aside>
  );
}
