import { useState } from 'react';
import { formatDate, formatCnpj } from '../../data/mockData';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';

export default function PublicPage() {
  const { buscarEmpresaPorCnpj, getProcessosByEmpresa } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [empresaId, setEmpresaId] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const found = buscarEmpresaPorCnpj(searchTerm);
    setEmpresaId(found?.id ?? null);
    setSearched(true);
    setLoading(false);
  };

  const empresa = empresaId ? buscarEmpresaPorCnpj(searchTerm) : null;
  const processos = empresa ? getProcessosByEmpresa(empresa.id) : [];
  const licencas = processos.flatMap(p => p.licencas.map(l => ({ ...l, protocolo: p.numeroProtocolo, tipo_proc: p.tipo })));

  return (
    <div className="public-page">
      <header className="public-header">
        <div className="public-header-content">
          <div className="public-logo">
            <div className="public-logo-icon">SEMMA</div>
            <div>
              <h1>Consulta Pública</h1>
              <p>Secretaria Municipal de Meio Ambiente — Parauapebas/PA</p>
            </div>
          </div>
          <button className="btn btn-outline-light" onClick={() => navigate('/login')}>
            Acesso Interno
          </button>
        </div>
      </header>

      <main className="public-main">
        <section className="public-hero">
          <h2>Consulta de Licenças Ambientais</h2>
          <p>Consulte a situação das licenças ambientais emitidas pela SEMMA para empresas do município de Parauapebas.</p>

          <div className="search-box">
            <input
              type="text"
              placeholder="Digite o CNPJ da empresa..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              className="search-input"
            />
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSearch}
              disabled={loading || !searchTerm.trim()}
            >
              {loading ? 'Buscando...' : 'Consultar'}
            </button>
          </div>

          <div className="search-hint">
            <strong>CNPJs para teste:</strong> 12.345.678/0001-90 · 23.456.789/0001-01 · 34.567.890/0001-12
          </div>
        </section>

        {searched && !empresa && (
          <section className="result-section">
            <div className="no-result">
              <span className="no-result-icon">🔍</span>
              <h3>Nenhuma empresa encontrada</h3>
              <p>Verifique o CNPJ e tente novamente.</p>
            </div>
          </section>
        )}

        {empresa && (
          <section className="result-section fade-in">
            <div className="result-header">
              <div>
                <h3>{empresa.razaoSocial}</h3>
                <p className="result-doc">{formatCnpj(empresa.cnpj)}</p>
                {empresa.endereco && <p style={{ fontSize: 13, color: '#555', marginTop: 4 }}>📍 {empresa.endereco}</p>}
              </div>
            </div>

            <div className="result-card">
              <h4>Licenças Ambientais ({licencas.length})</h4>
              {licencas.length === 0 ? (
                <p className="empty-text">Nenhuma licença ambiental registrada.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>N° Licença</th>
                        <th>Tipo</th>
                        <th>Processo</th>
                        <th>Emissão</th>
                        <th>Vencimento</th>
                        <th>Situação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {licencas.map(l => {
                        const vencida = new Date(l.vencimento) < new Date();
                        return (
                          <tr key={l.id}>
                            <td><strong>{l.numero}</strong></td>
                            <td>{l.tipo}</td>
                            <td>{l.protocolo}</td>
                            <td>{formatDate(l.emissao)}</td>
                            <td style={{ color: vencida ? 'var(--color-danger)' : undefined }}>
                              {formatDate(l.vencimento)}
                            </td>
                            <td>
                              <span className={`badge ${vencida ? 'badge-status-fiscalizacao' : 'badge-status-monitoramento'}`}>
                                {vencida ? 'Vencida' : 'Vigente'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="public-footer">
        <p>SEMMA — Secretaria Municipal de Meio Ambiente de Parauapebas/PA &copy; {new Date().getFullYear()}</p>
        <p>Consulta Pública de Licenças Ambientais</p>
      </footer>
    </div>
  );
}
