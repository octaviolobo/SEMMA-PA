import { useState } from 'react';
import { formatCurrency, formatDate, formatCnpj } from '../../../data/mockData';
import type { Empresa, UserRole } from '../../../types';
import { StatusProcessoBadge, GravidadeBadge, StatusAutoBadge } from '../../../components/ui/StatusBadge';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { podeAcessar } from '../../../utils/permissions';
import AcessoNegado from '../../../components/ui/AcessoNegado';

export default function FichaContribuintePanel() {
  const { buscarEmpresaPorCnpj, getProcessosByEmpresa, getAutosByEmpresa, calcularDebitoTotal } = useData();
  const { user } = useAuth();
  const role = (user?.role ?? 'protocolo') as UserRole;
  if (!podeAcessar(role, 'ficha')) return <AcessoNegado />;
  const [search, setSearch] = useState('');
  const [empresa, setEmpresa] = useState<Empresa | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!search.trim()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const found = buscarEmpresaPorCnpj(search);
    setEmpresa(found || null);
    setSearched(true);
    setLoading(false);
  };

  const processos = empresa ? getProcessosByEmpresa(empresa.id) : [];
  const autos     = empresa ? getAutosByEmpresa(empresa.id) : [];
  const debito    = empresa ? calcularDebitoTotal(empresa.id) : 0;
  const status    = debito > 0 ? 'devedor' : 'regular';

  return (
    <div className="pesquisa-panel">
      <div className="panel-card">
        <h3>Consulta por CNPJ</h3>
        <div className="search-filters" style={{ marginBottom: 8 }}>
          <input
            type="text"
            className="search-input"
            placeholder="Digite o CNPJ da empresa..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <button className="btn btn-primary" onClick={handleSearch} disabled={loading || !search.trim()}>
            {loading ? 'Buscando...' : 'Consultar'}
          </button>
        </div>
        <div className="search-hint">
          CNPJs para teste: 12.345.678/0001-90 · 23.456.789/0001-01 · 34.567.890/0001-12
        </div>
      </div>

      {searched && !empresa && (
        <div className="panel-card">
          <div className="no-result" style={{ padding: '40px 20px', textAlign: 'center' }}>
            <span style={{ fontSize: 48, display: 'block', marginBottom: 16 }}>🔍</span>
            <h3>Nenhuma empresa encontrada</h3>
            <p className="text-muted">Verifique o CNPJ e tente novamente.</p>
          </div>
        </div>
      )}

      {empresa && (
        <div className="panel-card fade-in">
          {/* Cabeçalho da Ficha */}
          <div className="ficha-header">
            <div>
              <div className="ficha-empresa-nome">{empresa.razaoSocial}</div>
              <div className="ficha-empresa-cnpj">{formatCnpj(empresa.cnpj)}</div>
              <div style={{ marginTop: 8, display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 13, color: 'var(--color-text-secondary)' }}>
                {empresa.endereco && <span>📍 {empresa.endereco}</span>}
                {empresa.email    && <span>✉ {empresa.email}</span>}
                {empresa.telefone && <span>📞 {empresa.telefone}</span>}
              </div>
            </div>
            <div className="ficha-debito-box">
              <span className={`badge badge-status-${status}`} style={{ marginBottom: 8, display: 'inline-block' }}>
                {status === 'devedor' ? 'Devedora' : 'Regular'}
              </span>
              {debito > 0 && (
                <>
                  <div className="ficha-debito-valor">{formatCurrency(debito)}</div>
                  <div className="ficha-debito-label">Débito Total em Aberto</div>
                </>
              )}
            </div>
          </div>

          {/* Autos de Infração */}
          <div className="detail-section">
            <h4>Autos de Infração ({autos.length})</h4>
            {autos.length === 0 ? (
              <p className="empty-text">Nenhum auto de infração registrado.</p>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nº Auto</th>
                      <th>Data</th>
                      <th>Tipo</th>
                      <th>Gravidade</th>
                      <th>Valor da Multa</th>
                      <th>Defesa</th>
                      <th>Recurso</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {autos.map(a => (
                      <tr key={a.id}>
                        <td><strong>{a.numero}</strong></td>
                        <td>{formatDate(a.criadoEm)}</td>
                        <td>{a.tipoInfracao}</td>
                        <td><GravidadeBadge gravidade={a.gravidade} /></td>
                        <td>{formatCurrency(a.valorMulta)}</td>
                        <td>{a.temDefesa ? 'Sim' : 'Não'}</td>
                        <td>{a.temRecurso ? 'Sim' : 'Não'}</td>
                        <td><StatusAutoBadge status={a.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Licenças Ambientais */}
          <div className="detail-section">
            <h4>Licenças Ambientais ({processos.flatMap(p => p.licencas).length})</h4>
            {processos.flatMap(p => p.licencas).length === 0 ? (
              <p className="empty-text">Nenhuma licença registrada.</p>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nº Licença</th>
                      <th>Tipo</th>
                      <th>Processo</th>
                      <th>Status do Processo</th>
                      <th>Emissão</th>
                      <th>Vencimento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processos.flatMap(p =>
                      p.licencas.map(l => (
                        <tr key={l.id}>
                          <td><strong>{l.numero}</strong></td>
                          <td>{l.tipo}</td>
                          <td>{p.numeroProtocolo}</td>
                          <td><StatusProcessoBadge status={p.statusAtual} /></td>
                          <td>{formatDate(l.emissao)}</td>
                          <td style={{ color: new Date(l.vencimento) < new Date() ? 'var(--color-danger)' : undefined }}>
                            {formatDate(l.vencimento)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Processos */}
          <div className="detail-section">
            <h4>Processos ({processos.length})</h4>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Protocolo</th><th>Tipo</th><th>Status</th><th>Condicionantes</th><th>Origem</th><th>Abertura</th></tr>
                </thead>
                <tbody>
                  {processos.map(p => (
                    <tr key={p.id}>
                      <td><strong>{p.numeroProtocolo}</strong></td>
                      <td>{p.tipo}</td>
                      <td><StatusProcessoBadge status={p.statusAtual} /></td>
                      <td>{p.condicionantes.filter(c => c.status !== 'cumprida').length} pendente(s)</td>
                      <td>{p.origem}</td>
                      <td>{formatDate(p.criadoEm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
