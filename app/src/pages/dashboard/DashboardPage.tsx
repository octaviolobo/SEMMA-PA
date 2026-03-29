import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import TopBar from '../../components/layout/TopBar';

const TITLES: Record<string, string> = {
  '/dashboard':                  'Dashboard',
  '/dashboard/condicionantes':   'Monitoramento de Condicionantes',
  '/dashboard/processos':        'Processos de Licenciamento',
  '/dashboard/fiscalizacao':     'Fiscalização',
  '/dashboard/ficha':            'Ficha do Contribuinte',
  '/dashboard/notificacoes':     'Notificações',
};

export default function DashboardPage() {
  const location = useLocation();
  const title = TITLES[location.pathname] || 'SEMMA-PA';

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <TopBar title={title} />
        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
