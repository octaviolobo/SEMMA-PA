import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import PublicPage from './pages/public/PublicPage';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import HomePanel from './pages/dashboard/panels/HomePanel';
import CondicionantesPanel from './pages/dashboard/panels/CondicionantesPanel';
import ProcessosPanel from './pages/dashboard/panels/ProcessosPanel';
import FiscalizacaoPanel from './pages/dashboard/panels/FiscalizacaoPanel';
import FichaContribuintePanel from './pages/dashboard/panels/FichaContribuintePanel';
import NotificacoesPanel from './pages/dashboard/panels/NotificacoesPanel';

function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <DataProvider>
          <Routes>
            <Route path="/" element={<PublicPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            >
              <Route index element={<HomePanel />} />
              <Route path="condicionantes" element={<CondicionantesPanel />} />
              <Route path="processos" element={<ProcessosPanel />} />
              <Route path="fiscalizacao" element={<FiscalizacaoPanel />} />
              <Route path="ficha" element={<FichaContribuintePanel />} />
              <Route path="notificacoes" element={<NotificacoesPanel />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </HashRouter>
  );
}

export default App;
