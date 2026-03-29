import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DEMO_CREDENTIALS } from '../../data/mockData';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const success = await login(email, senha);
    setLoading(false);

    if (success) {
      navigate('/dashboard');
    } else {
      setError('Credenciais inválidas. Verifique email e senha.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">SEMMA</div>
          <h2>Acesso ao Sistema</h2>
          <p>Gestão Ambiental · Parauapebas/PA</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="seu.email@semma.pa.gov.br"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              value={senha}
              onChange={e => setSenha(e.target.value)}
              placeholder="Digite sua senha"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="login-demo-info">
          <h4>Credenciais de demonstração:</h4>
          {DEMO_CREDENTIALS.map(c => (
            <div key={c.email} className="demo-cred">
              <span>{c.label}:</span> {c.email} / {c.senha}
            </div>
          ))}
        </div>

        <div className="login-back">
          <button className="btn btn-link" onClick={() => navigate('/')}>
            ← Voltar à consulta pública
          </button>
        </div>
      </div>
    </div>
  );
}
