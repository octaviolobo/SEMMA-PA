import { useState } from 'react';
import { formatCurrency, formatDate } from '../../../data/mockData';
import { MULTA_SUGERIDA, TIPOS_INFRACAO, type Gravidade, type UserRole } from '../../../types';
import { GravidadeBadge, StatusAutoBadge, StatusProcessoBadge } from '../../../components/ui/StatusBadge';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { filtrarProcessosPorAcesso, podeAcessar, podeLavrarAuto } from '../../../utils/permissions';
import AcessoNegado from '../../../components/ui/AcessoNegado';

export default function FiscalizacaoPanel() {
  const { processos, autos, getEmpresaById, addAuto } = useData();
  const { user } = useAuth();

  const role = (user?.role ?? 'protocolo') as UserRole;
  const userId = user?.id ?? '';

  if (!podeAcessar(role, 'fiscalizacao')) return <AcessoNegado />;

  // Fiscal vê apenas seus processos; gestor/admin veem tudo
  const processosVisiveis = filtrarProcessosPorAcesso(processos, role, userId);

  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    empresaId: '',
    processoId: '',
    tipoInfracao: '',
    gravidade: 'media' as Gravidade,
    descricao: '',
    valorMulta: '',
  });

  const emFiscalizacao = processosVisiveis.filter(p => p.statusAtual === 'fiscalizacao');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => {
      const next = { ...prev, [name]: value };
      // sugestão automática de multa
      if ((name === 'tipoInfracao' || name === 'gravidade') && next.tipoInfracao && next.gravidade) {
        const sugerido = MULTA_SUGERIDA[next.tipoInfracao]?.[next.gravidade as Gravidade];
        if (sugerido) next.valorMulta = String(sugerido);
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAuto({
      empresaId: form.empresaId,
      processoId: form.processoId || undefined,
      tipoInfracao: form.tipoInfracao,
      gravidade: form.gravidade,
      descricao: form.descricao,
      valorMulta: parseFloat(form.valorMulta),
      responsavel: user?.nome || 'Fiscal',
    });
    setSubmitted(true);
    setForm({ empresaId: '', processoId: '', tipoInfracao: '', gravidade: 'media', descricao: '', valorMulta: '' });
    setShowForm(false);
    setTimeout(() => setSubmitted(false), 4000);
  };

  const processosParaForm = processosVisiveis.filter(p => ['monitoramento', 'fiscalizacao'].includes(p.statusAtual));
  const autosVisiveis = autos.filter(a =>
    processosVisiveis.some(p => p.empresaId === a.empresaId)
  );

  return (
    <div>
      {/* Fila de fiscalização */}
      <div className="panel-toolbar">
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
          Processos em Fiscalização ({emFiscalizacao.length})
        </h3>
        {podeLavrarAuto(role) && (
          <button className="btn btn-primary" onClick={() => setShowForm(v => !v)}>
            + Novo Auto de Infração
          </button>
        )}
      </div>

      {submitted && (
        <div className="alert alert-success fade-in">Auto de infração cadastrado com sucesso!</div>
      )}

      {/* Formulário */}
      {showForm && (
        <div className="panel-card fade-in" style={{ marginBottom: 20 }}>
          <h3>Novo Auto de Infração</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Empresa *</label>
                <select name="empresaId" value={form.empresaId} onChange={handleChange} required>
                  <option value="">Selecione...</option>
                  {processosParaForm.map(p => {
                    const emp = getEmpresaById(p.empresaId);
                    return (
                      <option key={p.id} value={p.empresaId}>
                        {emp?.razaoSocial} — {p.numeroProtocolo}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="form-group">
                <label>Vincular ao Processo</label>
                <select name="processoId" value={form.processoId} onChange={handleChange}>
                  <option value="">Nenhum (auto avulso)</option>
                  {processosParaForm
                    .filter(p => p.empresaId === form.empresaId)
                    .map(p => (
                      <option key={p.id} value={p.id}>{p.numeroProtocolo}</option>
                    ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group form-group-wide">
                <label>Tipo de Infração *</label>
                <select name="tipoInfracao" value={form.tipoInfracao} onChange={handleChange} required>
                  <option value="">Selecione...</option>
                  {TIPOS_INFRACAO.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Gravidade *</label>
                <select name="gravidade" value={form.gravidade} onChange={handleChange} required>
                  <option value="leve">Leve</option>
                  <option value="media">Média</option>
                  <option value="grave">Grave</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group form-group-wide">
                <label>Descrição *</label>
                <textarea name="descricao" value={form.descricao} onChange={handleChange} rows={3} required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Valor da Multa (R$) *</label>
                <input
                  name="valorMulta"
                  type="number"
                  step="0.01"
                  value={form.valorMulta}
                  onChange={handleChange}
                  required
                />
                {form.tipoInfracao && form.gravidade && MULTA_SUGERIDA[form.tipoInfracao]?.[form.gravidade] && (
                  <span style={{ fontSize: 12, color: 'var(--color-primary)', marginTop: 4 }}>
                    Valor sugerido: {formatCurrency(MULTA_SUGERIDA[form.tipoInfracao][form.gravidade])}
                  </span>
                )}
              </div>
            </div>

            <div className="form-actions" style={{ paddingTop: 16, display: 'flex', gap: 12 }}>
              <button type="submit" className="btn btn-primary">Lavrar Auto</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {/* Fila */}
      {emFiscalizacao.length === 0 ? (
        <div className="panel-card"><p className="empty-text">Nenhum processo em fiscalização.</p></div>
      ) : (
        <div className="panel-card">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Protocolo</th>
                  <th>Empresa</th>
                  <th>Tipo</th>
                  <th>Status</th>
                  <th>Condicionante Descumprida</th>
                  <th>Autos</th>
                  <th>Desde</th>
                </tr>
              </thead>
              <tbody>
                {emFiscalizacao.map(p => {
                  const emp = getEmpresaById(p.empresaId);
                  const desc = p.condicionantes.filter(c => c.status === 'descumprida');
                  const autosP = autos.filter(a => a.processoId === p.id);
                  const esc = [...p.historico].reverse().find(h => h.status === 'fiscalizacao');
                  return (
                    <tr key={p.id}>
                      <td><strong>{p.numeroProtocolo}</strong></td>
                      <td>{emp?.razaoSocial}</td>
                      <td>{p.tipo}</td>
                      <td><StatusProcessoBadge status={p.statusAtual} /></td>
                      <td>
                        {desc.length > 0
                          ? desc.map(c => <div key={c.id} style={{ fontSize: 12 }}>{c.descricao.slice(0, 60)}…</div>)
                          : <span className="text-muted">—</span>}
                      </td>
                      <td>{autosP.length}</td>
                      <td>{esc ? formatDate(esc.data) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Histórico de autos */}
      <div className="panel-card" style={{ marginTop: 16 }}>
        <h3>Histórico de Autos de Infração</h3>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nº Auto</th>
                <th>Empresa</th>
                <th>Tipo</th>
                <th>Gravidade</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Data</th>
                <th>Responsável</th>
              </tr>
            </thead>
            <tbody>
              {autosVisiveis.map(a => {
                const emp = getEmpresaById(a.empresaId);
                return (
                  <tr key={a.id}>
                    <td><strong>{a.numero}</strong></td>
                    <td>{emp?.razaoSocial}</td>
                    <td>{a.tipoInfracao}</td>
                    <td><GravidadeBadge gravidade={a.gravidade} /></td>
                    <td>{formatCurrency(a.valorMulta)}</td>
                    <td><StatusAutoBadge status={a.status} /></td>
                    <td>{formatDate(a.criadoEm)}</td>
                    <td>{a.responsavel}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
