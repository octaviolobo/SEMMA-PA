import { useNavigate } from 'react-router-dom';

export default function AcessoNegado() {
  const navigate = useNavigate();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 320, gap: 16, textAlign: 'center' }}>
      <div style={{ fontSize: 48 }}>🔒</div>
      <h2 style={{ margin: 0, color: 'var(--color-text)' }}>Acesso Restrito</h2>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: 340, margin: 0 }}>
        Você não tem permissão para acessar esta área. Entre em contato com o administrador do sistema.
      </p>
      <button className="btn btn-outline" onClick={() => navigate('/dashboard')}>
        Voltar ao Dashboard
      </button>
    </div>
  );
}
