import { useState } from 'react';
import { formatDate, formatCurrency, mockUsuarios, brParaIso, mascaraData, formatCnpj } from '../../../data/mockData';
import {
  STATUS_PROCESSO_ORDER, STATUS_PROCESSO_LABELS,
  TIPO_LICENCA_LABELS, TIPO_CONDICIONANTE_LABELS,
  MULTA_SUGERIDA, TIPOS_INFRACAO,
  type StatusProcesso, type Processo, type TipoCondicionante, type TipoLicenca, type Gravidade,
} from '../../../types';
import { StatusProcessoBadge, CondicionanteBadge, DiasRestantesBadge } from '../../../components/ui/StatusBadge';
import Modal from '../../../components/ui/Modal';
import { useData, type CondicionantePayload, type NovoProcessoPayload } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { filtrarProcessosPorAcesso, podeEditarCondicionantes } from '../../../utils/permissions';
import type { UserRole } from '../../../types';

const KANBAN_STATUS: StatusProcesso[] = [
  'protocolo', 'analise', 'vistoria', 'aprovacao', 'monitoramento', 'fiscalizacao',
];

const FORM_NOVO_EMPTY = {
  origem: 'Protocolo Físico' as 'Empresa Digital' | 'Protocolo Físico',
  empresaId: '',
  tipo: 'LP' as TipoLicenca,
  responsavelId: '',
  observacao: '',
  // nova empresa
  novaEmpresa: false,
  razaoSocial: '',
  cnpj: '',
  endereco: '',
  emailEmpresa: '',
  telefone: '',
};

export default function ProcessosPanel() {
  const { processos, empresas, getEmpresaById, addProcesso } = useData();
  const { user } = useAuth();
  const [view, setView] = useState<'kanban' | 'lista'>('kanban');
  const [selected, setSelected] = useState<Processo | null>(null);
  const [filterStatus, setFilterStatus] = useState<StatusProcesso | ''>('');
  const [showNovoModal, setShowNovoModal] = useState(false);
  const [novoForm, setNovoForm] = useState(FORM_NOVO_EMPTY);
  const [novoSuccess, setNovoSuccess] = useState('');

  const role = (user?.role ?? 'protocolo') as UserRole;
  const userId = user?.id ?? '';

  // Filtra processos pelo nível de acesso do usuário logado
  const processosVisiveis = filtrarProcessosPorAcesso(processos, role, userId);

  // Mantém o detalhe sempre atualizado após edições no contexto
  const selectedAtualizado = selected
    ? processosVisiveis.find(p => p.id === selected.id) ?? null
    : null;

  const filtered = filterStatus
    ? processosVisiveis.filter(p => p.statusAtual === filterStatus)
    : processosVisiveis;
  const byStatus = (s: StatusProcesso) => processosVisiveis.filter(p => p.statusAtual === s);

  const handleNovoProcesso = () => {
    const payload: NovoProcessoPayload = {
      empresaId: novoForm.novaEmpresa ? '' : novoForm.empresaId,
      novaEmpresa: novoForm.novaEmpresa ? {
        razaoSocial: novoForm.razaoSocial.trim(),
        cnpj: novoForm.cnpj.trim(),
        endereco: novoForm.endereco.trim(),
        email: novoForm.emailEmpresa.trim() || undefined,
        telefone: novoForm.telefone.trim() || undefined,
      } : undefined,
      tipo: novoForm.tipo,
      responsavelId: novoForm.responsavelId,
      origem: novoForm.origem,
      observacao: novoForm.observacao.trim() || undefined,
    };
    const id = addProcesso(payload);
    const criado = processos.find(p => p.id === id) ?? { numeroProtocolo: '...' };
    setNovoSuccess((criado as Processo).numeroProtocolo ?? id);
    setNovoForm(FORM_NOVO_EMPTY);
    setTimeout(() => { setShowNovoModal(false); setNovoSuccess(''); }, 2000);
  };

  const novoFormValido = novoForm.tipo && novoForm.responsavelId &&
    (novoForm.novaEmpresa
      ? novoForm.razaoSocial.trim() && novoForm.cnpj.trim() && novoForm.endereco.trim()
      : novoForm.empresaId);

  return (
    <div className="processos-panel">
      <div className="panel-toolbar">
        <div className="toolbar-left">
          <button className={`btn ${view === 'kanban' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setView('kanban')}>Kanban</button>
          <button className={`btn ${view === 'lista'  ? 'btn-primary' : 'btn-outline'}`} onClick={() => setView('lista')}>Lista</button>
        </div>
        <div className="toolbar-right" style={{ display: 'flex', gap: 8 }}>
          <select className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value as StatusProcesso | '')}>
            <option value="">Todos os status</option>
            {STATUS_PROCESSO_ORDER.map(s => (
              <option key={s} value={s}>{STATUS_PROCESSO_LABELS[s]}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setShowNovoModal(true)}>
            + Novo Processo
          </button>
        </div>
      </div>

      {view === 'kanban' ? (
        <div className="kanban-board">
          {KANBAN_STATUS.map(s => {
            const procs = byStatus(s);
            return (
              <div key={s} className="kanban-column">
                <div className="kanban-column-header">
                  <span>{STATUS_PROCESSO_LABELS[s]}</span>
                  <span className="kanban-count">{procs.length}</span>
                </div>
                <div className="kanban-cards">
                  {procs.map(p => {
                    const emp = getEmpresaById(p.empresaId);
                    const urgente = p.condicionantes.some(c =>
                      c.status === 'descumprida' || (c.status === 'pendente' && c.diasRestantes <= 7)
                    );
                    return (
                      <div
                        key={p.id}
                        className={`kanban-card ${urgente ? 'urgent' : ''}`}
                        onClick={() => setSelected(p)}
                      >
                        <div className="kanban-card-auto">{p.numeroProtocolo}</div>
                        <div className="kanban-card-name">{emp?.razaoSocial}</div>
                        <div style={{ marginTop: 6, fontSize: 11, color: 'var(--color-text-muted)' }}>
                          {TIPO_LICENCA_LABELS[p.tipo]}
                        </div>
                        {p.condicionantes.length > 0 && (
                          <div style={{ marginTop: 6 }}>
                            {p.condicionantes.filter(c => c.status !== 'cumprida').slice(0, 2).map(c => (
                              <div key={c.id} style={{ marginBottom: 3 }}>
                                <CondicionanteBadge status={c.status} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {procs.length === 0 && <div className="kanban-empty">Nenhum processo</div>}
                </div>
              </div>
            );
          })}
        </div>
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
                  <th>Responsável</th>
                  <th>Condicionantes</th>
                  <th>Atualizado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => {
                  const emp = getEmpresaById(p.empresaId);
                  const resp = mockUsuarios.find(u => u.id === p.responsavelId);
                  const abertas = p.condicionantes.filter(c => c.status !== 'cumprida');
                  return (
                    <tr key={p.id}>
                      <td><strong>{p.numeroProtocolo}</strong></td>
                      <td>{emp?.razaoSocial}</td>
                      <td>{p.tipo}</td>
                      <td><StatusProcessoBadge status={p.statusAtual} /></td>
                      <td>{resp?.nome}</td>
                      <td>{abertas.length > 0 ? `${abertas.length} pendente(s)` : <span className="text-muted">—</span>}</td>
                      <td>{formatDate(p.atualizadoEm)}</td>
                      <td>
                        <button className="btn btn-sm btn-outline" onClick={() => setSelected(p)}>Ver</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={!!selectedAtualizado}
        onClose={() => setSelected(null)}
        title={selectedAtualizado?.numeroProtocolo || ''}
        size="lg"
      >
        {selectedAtualizado && <ProcessoDetail processo={selectedAtualizado} role={role} />}
      </Modal>

      {/* ── Modal Novo Processo ─────────────────────────────────────── */}
      <Modal isOpen={showNovoModal} onClose={() => { setShowNovoModal(false); setNovoForm(FORM_NOVO_EMPTY); setNovoSuccess(''); }} title="Novo Processo" size="lg">
        {novoSuccess ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
            <h3>Processo cadastrado!</h3>
            <p style={{ color: 'var(--color-text-muted)' }}>Protocolo: <strong>{novoSuccess}</strong></p>
          </div>
        ) : (
          <div>
            {/* Origem */}
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Origem do Processo</label>
              <div style={{ display: 'flex', gap: 12 }}>
                {(['Protocolo Físico', 'Empresa Digital'] as const).map(o => (
                  <label key={o} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '10px 16px', borderRadius: 8, border: `2px solid ${novoForm.origem === o ? 'var(--color-primary)' : '#e2e8f0'}`, background: novoForm.origem === o ? 'var(--color-primary)10' : '#fff', flex: 1, justifyContent: 'center', fontWeight: 600, fontSize: 14 }}>
                    <input type="radio" style={{ display: 'none' }} checked={novoForm.origem === o} onChange={() => setNovoForm(f => ({ ...f, origem: o }))} />
                    {o === 'Protocolo Físico' ? '📄 Protocolo Físico' : '💻 Empresa Digital'}
                  </label>
                ))}
              </div>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 6 }}>
                {novoForm.origem === 'Protocolo Físico'
                  ? 'Requerimento entregue presencialmente no balcão da SEMMA.'
                  : 'Processo originado pelo portal Empresa Digital (simulação de integração).'}
              </p>
            </div>

            {/* Empresa */}
            <div className="form-group" style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label className="form-label" style={{ margin: 0 }}>Empresa <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <label style={{ fontSize: 12, cursor: 'pointer', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <input type="checkbox" checked={novoForm.novaEmpresa} onChange={e => setNovoForm(f => ({ ...f, novaEmpresa: e.target.checked, empresaId: '' }))} />
                  &nbsp;Cadastrar nova empresa
                </label>
              </div>

              {novoForm.novaEmpresa ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div className="form-group">
                    <label className="form-label">Razão Social *</label>
                    <input className="form-control" value={novoForm.razaoSocial} onChange={e => setNovoForm(f => ({ ...f, razaoSocial: e.target.value }))} placeholder="Nome da empresa" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CNPJ *</label>
                    <input className="form-control" value={novoForm.cnpj} onChange={e => setNovoForm(f => ({ ...f, cnpj: e.target.value }))} placeholder="00.000.000/0000-00" />
                  </div>
                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Endereço *</label>
                    <input className="form-control" value={novoForm.endereco} onChange={e => setNovoForm(f => ({ ...f, endereco: e.target.value }))} placeholder="Rua, número, bairro, município/UF" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">E-mail</label>
                    <input className="form-control" type="email" value={novoForm.emailEmpresa} onChange={e => setNovoForm(f => ({ ...f, emailEmpresa: e.target.value }))} placeholder="contato@empresa.com.br" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Telefone</label>
                    <input className="form-control" value={novoForm.telefone} onChange={e => setNovoForm(f => ({ ...f, telefone: e.target.value }))} placeholder="(94) 99999-0000" />
                  </div>
                </div>
              ) : (
                <select className="form-control" value={novoForm.empresaId} onChange={e => setNovoForm(f => ({ ...f, empresaId: e.target.value }))}>
                  <option value="">Selecione uma empresa cadastrada...</option>
                  {empresas.map(e => (
                    <option key={e.id} value={e.id}>{e.razaoSocial} — {formatCnpj(e.cnpj)}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Tipo + Responsável */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
              <div className="form-group">
                <label className="form-label">Tipo de Licença <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <select className="form-control" value={novoForm.tipo} onChange={e => setNovoForm(f => ({ ...f, tipo: e.target.value as TipoLicenca }))}>
                  {(Object.entries(TIPO_LICENCA_LABELS) as [TipoLicenca, string][]).map(([k, v]) => (
                    <option key={k} value={k}>{k} — {v}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Responsável Técnico <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <select className="form-control" value={novoForm.responsavelId} onChange={e => setNovoForm(f => ({ ...f, responsavelId: e.target.value }))}>
                  <option value="">Selecione...</option>
                  {mockUsuarios.filter(u => ['tecnico', 'fiscal', 'gestor', 'admin'].includes(u.role)).map(u => (
                    <option key={u.id} value={u.id}>{u.nome} ({u.role})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Observação */}
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">Observação inicial</label>
              <textarea className="form-control" rows={2} placeholder="Informações adicionais do protocolo..." value={novoForm.observacao} onChange={e => setNovoForm(f => ({ ...f, observacao: e.target.value }))} />
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => { setShowNovoModal(false); setNovoForm(FORM_NOVO_EMPTY); }}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleNovoProcesso} disabled={!novoFormValido}>
                Protocolar Processo
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ── Form state ──────────────────────────────────────────────────────────────

interface CondForm {
  descricao: string;
  prazo: string;       // YYYY-MM-DD (armazenamento interno)
  prazoDisplay: string; // DD/MM/YYYY (exibição no input)
  tipo: TipoCondicionante;
  responsavel: string;
}
const COND_FORM_EMPTY: CondForm = { descricao: '', prazo: '', prazoDisplay: '', tipo: 'obrigatoria', responsavel: '' };

// ── Mapa de transições de fase ──────────────────────────────────────────────

const PROXIMA_FASE: Partial<Record<StatusProcesso, StatusProcesso>> = {
  protocolo:     'analise',
  analise:       'vistoria',
  vistoria:      'aprovacao',
  aprovacao:     'monitoramento',
  monitoramento: 'fiscalizacao',
};

const FASE_LABEL_ACAO: Partial<Record<StatusProcesso, string>> = {
  analise:       'Iniciar Análise Técnica',
  vistoria:      'Agendar Vistoria',
  aprovacao:     'Aprovar e Emitir Licença',
  monitoramento: 'Iniciar Monitoramento',
  fiscalizacao:  'Escalar para Fiscalização',
};

// ── ProcessoDetail ──────────────────────────────────────────────────────────

function ProcessoDetail({ processo, role }: { processo: Processo; role: UserRole }) {
  const { getEmpresaById, addCondicionante, updateCondicionante, deleteCondicionante,
    marcarCumprida, marcarPendente, descumprir, avancarFase, updateProcesso, deleteProcesso, addAuto } = useData();
  const { user } = useAuth();
  const empresa = getEmpresaById(processo.empresaId);
  const responsavel = mockUsuarios.find(u => u.id === processo.responsavelId);

  // tabs
  const [tab, setTab] = useState<'info' | 'condicionantes' | 'historico'>('info');

  // condicionante form
  const [condForm, setCondForm] = useState<CondForm>(COND_FORM_EMPTY);
  const [editingCondId, setEditingCondId] = useState<string | null>(null);
  const [showCondForm, setShowCondForm] = useState(false);
  const [deleteCondConfirm, setDeleteCondConfirm] = useState<{ id: string; descricao: string } | null>(null);
  const [descumprirConfirm, setDescumprirConfirm] = useState<{ id: string; descricao: string } | null>(null);

  // auto de infração inline
  const [autoCondId, setAutoCondId] = useState<string | null>(null);
  const [autoForm, setAutoForm] = useState({ tipoInfracao: '', gravidade: 'media' as Gravidade, descricao: '', valorMulta: '' });

  // avançar fase
  const [showAvancar, setShowAvancar] = useState(false);
  const [obsAvanco, setObsAvanco] = useState('');

  // editar processo
  const [showEditar, setShowEditar] = useState(false);
  const [editResp, setEditResp] = useState(processo.responsavelId);
  const [editObs, setEditObs] = useState('');

  // excluir processo
  const [showExcluir, setShowExcluir] = useState(false);

  const proximaFase = PROXIMA_FASE[processo.statusAtual];
  const podeGerenciar =
    ['aprovacao', 'monitoramento', 'fiscalizacao'].includes(processo.statusAtual) &&
    podeEditarCondicionantes(role);
  const podeAvancar = !!proximaFase && ['admin', 'gestor', 'tecnico'].includes(role);
  const podeExcluir = ['admin', 'gestor'].includes(role);

  // Encerramento: monitoramento com todas as condicionantes cumpridas
  const todasCumpridas =
    processo.condicionantes.length > 0 &&
    processo.condicionantes.every(c => c.status === 'cumprida');
  const podeEncerrar =
    ['monitoramento', 'fiscalizacao'].includes(processo.statusAtual) &&
    todasCumpridas &&
    ['admin', 'gestor'].includes(role);

  const [showEncerrar, setShowEncerrar] = useState(false);
  const [obsEncerramento, setObsEncerramento] = useState('');

  const openCreate = () => {
    setCondForm(COND_FORM_EMPTY);
    setEditingCondId(null);
    setShowCondForm(true);
  };

  const openEdit = (c: typeof processo.condicionantes[0]) => {
    setCondForm({
      descricao: c.descricao,
      prazo: c.prazo,
      prazoDisplay: formatDate(c.prazo),
      tipo: c.tipo,
      responsavel: c.responsavel ?? '',
    });
    setEditingCondId(c.id);
    setShowCondForm(true);
  };

  const handleSave = () => {
    if (!condForm.descricao.trim() || !condForm.prazo) return;
    const payload: CondicionantePayload = {
      descricao: condForm.descricao.trim(),
      prazo: condForm.prazo,
      tipo: condForm.tipo,
      responsavel: condForm.responsavel.trim(),
    };
    if (editingCondId) {
      updateCondicionante(processo.id, editingCondId, payload);
    } else {
      addCondicionante(processo.id, payload);
    }
    setShowCondForm(false);
    setEditingCondId(null);
  };

  const handleDeleteCond = () => {
    if (!deleteCondConfirm) return;
    deleteCondicionante(processo.id, deleteCondConfirm.id);
    setDeleteCondConfirm(null);
  };

  const handleDescumprir = () => {
    if (!descumprirConfirm) return;
    descumprir(processo.id, descumprirConfirm.id);
    setDescumprirConfirm(null);
  };

  const handleAvancar = () => {
    if (!proximaFase) return;
    avancarFase(processo.id, proximaFase, obsAvanco.trim() || `Processo avançado para ${STATUS_PROCESSO_LABELS[proximaFase]}.`, user?.nome ?? 'Sistema');
    setShowAvancar(false);
    setObsAvanco('');
  };

  const handleEncerrar = () => {
    avancarFase(
      processo.id,
      'encerrado',
      obsEncerramento.trim() || 'Todas as condicionantes cumpridas. Processo encerrado e arquivado.',
      user?.nome ?? 'Sistema',
    );
    setShowEncerrar(false);
    setObsEncerramento('');
  };

  const handleEditar = () => {
    updateProcesso(processo.id, {
      responsavelId: editResp !== processo.responsavelId ? editResp : undefined,
      observacao: editObs.trim() || undefined,
    });
    setShowEditar(false);
    setEditObs('');
  };

  return (
    <div>
      {/* ── Banner: todas condicionantes cumpridas ── */}
      {todasCumpridas && ['monitoramento', 'fiscalizacao'].includes(processo.statusAtual) && (
        <div style={{
          background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8,
          padding: '12px 16px', marginBottom: 16, display: 'flex',
          alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: 20 }}>✅</span>
          <div style={{ flex: 1 }}>
            <strong style={{ color: '#166534' }}>Todas as condicionantes foram cumpridas!</strong>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#166534' }}>
              O processo está apto para encerramento e arquivamento.
            </p>
          </div>
          {podeEncerrar && (
            <button
              className="btn btn-sm"
              style={{ background: '#16a34a', color: '#fff', border: 'none', whiteSpace: 'nowrap' }}
              onClick={() => setShowEncerrar(true)}
            >
              Encerrar Processo
            </button>
          )}
        </div>
      )}

      {/* ── Encerrado: badge informativo ── */}
      {processo.statusAtual === 'encerrado' && (
        <div style={{
          background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 8,
          padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 20 }}>📁</span>
          <div>
            <strong style={{ color: '#475569' }}>Processo Encerrado e Arquivado</strong>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#64748b' }}>
              Consulte o histórico para ver o registro completo da tramitação.
            </p>
          </div>
        </div>
      )}

      {/* ── Barra de ações do processo ── */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', borderBottom: '1px solid #e2e8f0', paddingBottom: 14 }}>
        {podeAvancar && processo.statusAtual !== 'encerrado' && !podeEncerrar && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowAvancar(true)}>
            ▶ {FASE_LABEL_ACAO[proximaFase!] ?? `Avançar para ${STATUS_PROCESSO_LABELS[proximaFase!]}`}
          </button>
        )}
        <button className="btn btn-outline btn-sm" onClick={() => { setEditResp(processo.responsavelId); setShowEditar(true); }}>
          ✎ Editar Processo
        </button>
        {podeExcluir && (
          <button className="btn btn-outline btn-sm" style={{ color: '#dc2626', borderColor: '#dc2626' }} onClick={() => setShowExcluir(true)}>
            🗑 Excluir
          </button>
        )}
        <div style={{ marginLeft: 'auto' }}>
          <StatusProcessoBadge status={processo.statusAtual} />
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, borderBottom: '2px solid #e2e8f0' }}>
        {(['info', 'condicionantes', 'historico'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '6px 16px', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: tab === t ? 700 : 400,
              borderBottom: tab === t ? '2px solid var(--color-primary)' : '2px solid transparent',
              color: tab === t ? 'var(--color-primary)' : 'var(--color-text-muted)',
              marginBottom: -2, fontSize: 14,
            }}
          >
            {t === 'info' ? 'Informações' : t === 'condicionantes' ? `Condicionantes (${processo.condicionantes.length})` : 'Histórico'}
          </button>
        ))}
      </div>

      {/* ── Tab: Informações ── */}
      {tab === 'info' && (
        <div className="detail-grid">
          <div className="detail-section">
            <h4>Empresa</h4>
            <div className="detail-field"><label>Razão Social:</label> <span>{empresa?.razaoSocial}</span></div>
            <div className="detail-field"><label>CNPJ:</label> <span>{empresa?.cnpj}</span></div>
            <div className="detail-field"><label>Endereço:</label> <span>{empresa?.endereco}</span></div>
          </div>
          <div className="detail-section">
            <h4>Processo</h4>
            <div className="detail-field"><label>Protocolo:</label> <span>{processo.numeroProtocolo}</span></div>
            <div className="detail-field"><label>Tipo:</label> <span>{TIPO_LICENCA_LABELS[processo.tipo]}</span></div>
            <div className="detail-field"><label>Responsável:</label> <span>{responsavel?.nome}</span></div>
            <div className="detail-field"><label>Origem:</label> <span>{processo.origem}</span></div>
            <div className="detail-field"><label>Criado em:</label> <span>{formatDate(processo.criadoEm)}</span></div>
          </div>
          {processo.licencas.length > 0 && (
            <div className="detail-section" style={{ gridColumn: '1 / -1' }}>
              <h4>Licenças Emitidas</h4>
              {processo.licencas.map(l => (
                <div key={l.id} className="detail-field">
                  <label>{l.tipo}:</label>
                  <span>{l.numero} — emissão {formatDate(l.emissao)} · vencimento {formatDate(l.vencimento)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Condicionantes ── */}
      {tab === 'condicionantes' && (
      <div className="detail-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h4 style={{ margin: 0 }}>Condicionantes ({processo.condicionantes.length})</h4>
          {podeGerenciar && !showCondForm && (
            <button className="btn btn-sm btn-primary" onClick={openCreate}>
              + Adicionar Condicionante
            </button>
          )}
        </div>
        {!podeGerenciar && processo.statusAtual !== 'aprovacao' && !['monitoramento','fiscalizacao'].includes(processo.statusAtual) && (
          <div className="alert" style={{ background: '#fef9c3', borderColor: '#fde047', color: '#854d0e', marginBottom: 12, fontSize: 13 }}>
            Condicionantes serão habilitadas após a aprovação do processo e emissão da licença.
          </div>
        )}

        {/* Formulário inline de criação/edição */}
        {showCondForm && (
          <div className="panel-card" style={{ marginBottom: 16, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h5 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)' }}>
              {editingCondId ? 'Editar condicionante' : 'Nova condicionante'}
            </h5>

            <div className="form-group" style={{ marginBottom: 10 }}>
              <label className="form-label">Descrição <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <textarea
                className="form-control"
                rows={2}
                placeholder="Descreva a obrigação a ser cumprida..."
                value={condForm.descricao}
                onChange={e => setCondForm(f => ({ ...f, descricao: e.target.value }))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
              <div className="form-group">
                <label className="form-label">Tipo <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <select
                  className="form-control"
                  value={condForm.tipo}
                  onChange={e => setCondForm(f => ({ ...f, tipo: e.target.value as TipoCondicionante }))}
                >
                  {(Object.entries(TIPO_CONDICIONANTE_LABELS) as [TipoCondicionante, string][]).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Prazo <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  value={condForm.prazoDisplay}
                  onChange={e => {
                    const display = mascaraData(e.target.value);
                    const iso = display.length === 10 ? brParaIso(display) : '';
                    setCondForm(f => ({ ...f, prazoDisplay: display, prazo: iso }));
                  }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Responsável</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nome do técnico"
                  value={condForm.responsavel}
                  onChange={e => setCondForm(f => ({ ...f, responsavel: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-sm btn-outline" onClick={() => { setShowCondForm(false); setEditingCondId(null); }}>
                Cancelar
              </button>
              <button
                className="btn btn-sm btn-primary"
                onClick={handleSave}
                disabled={!condForm.descricao.trim() || condForm.prazo === ''}
              >
                {editingCondId ? 'Salvar' : 'Adicionar'}
              </button>
            </div>
          </div>
        )}

        {/* Formulário inline de auto de infração */}
        {autoCondId && (
          <div className="panel-card" style={{ marginBottom: 16, background: '#fffbeb', border: '1px solid #fde68a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h5 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#92400e' }}>
                ⚖️ Lavrar Auto de Infração
              </h5>
              <button className="btn btn-sm btn-outline" onClick={() => setAutoCondId(null)}>×</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
              <div className="form-group">
                <label className="form-label">Tipo de Infração <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <select
                  className="form-control"
                  value={autoForm.tipoInfracao}
                  onChange={e => {
                    const tipo = e.target.value;
                    const sugerido = MULTA_SUGERIDA[tipo]?.[autoForm.gravidade];
                    setAutoForm(f => ({ ...f, tipoInfracao: tipo, valorMulta: sugerido ? String(sugerido) : f.valorMulta }));
                  }}
                >
                  <option value="">Selecione...</option>
                  {TIPOS_INFRACAO.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Gravidade <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <select
                  className="form-control"
                  value={autoForm.gravidade}
                  onChange={e => {
                    const grav = e.target.value as Gravidade;
                    const sugerido = MULTA_SUGERIDA[autoForm.tipoInfracao]?.[grav];
                    setAutoForm(f => ({ ...f, gravidade: grav, valorMulta: sugerido ? String(sugerido) : f.valorMulta }));
                  }}
                >
                  <option value="leve">Leve</option>
                  <option value="media">Média</option>
                  <option value="grave">Grave</option>
                  <option value="gravissima">Gravíssima</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 10 }}>
              <label className="form-label">Descrição <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <textarea
                className="form-control"
                rows={2}
                value={autoForm.descricao}
                onChange={e => setAutoForm(f => ({ ...f, descricao: e.target.value }))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12, alignItems: 'flex-end' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Valor da Multa (R$) <span style={{ color: 'var(--color-danger)' }}>*</span></label>
                <input
                  type="number"
                  className="form-control"
                  min={0}
                  placeholder="0,00"
                  value={autoForm.valorMulta}
                  onChange={e => setAutoForm(f => ({ ...f, valorMulta: e.target.value }))}
                />
                {autoForm.tipoInfracao && MULTA_SUGERIDA[autoForm.tipoInfracao]?.[autoForm.gravidade] && (
                  <span style={{ fontSize: 11, color: '#92400e', marginTop: 2, display: 'block' }}>
                    Valor sugerido: {formatCurrency(MULTA_SUGERIDA[autoForm.tipoInfracao][autoForm.gravidade])}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="btn btn-sm btn-outline" onClick={() => setAutoCondId(null)}>Cancelar</button>
                <button
                  className="btn btn-sm btn-primary"
                  style={{ background: '#d97706', borderColor: '#d97706' }}
                  disabled={!autoForm.tipoInfracao || !autoForm.descricao.trim() || !autoForm.valorMulta}
                  onClick={() => {
                    addAuto({
                      empresaId: processo.empresaId,
                      processoId: processo.id,
                      tipoInfracao: autoForm.tipoInfracao,
                      gravidade: autoForm.gravidade,
                      descricao: autoForm.descricao.trim(),
                      valorMulta: Number(autoForm.valorMulta),
                      responsavel: user?.nome ?? 'Sistema',
                    });
                    setAutoCondId(null);
                    setAutoForm({ tipoInfracao: '', gravidade: 'media', descricao: '', valorMulta: '' });
                  }}
                >
                  Lavrar Auto
                </button>
              </div>
            </div>
          </div>
        )}

        {processo.condicionantes.length === 0 ? (
          <p className="empty-text">Nenhuma condicionante cadastrada.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Tipo</th>
                  <th>Responsável</th>
                  <th>Prazo</th>
                  <th>Dias</th>
                  <th>Status</th>
                  {podeGerenciar && <th>Ações</th>}
                </tr>
              </thead>
              <tbody>
                {processo.condicionantes.map(c => (
                  <tr key={c.id}>
                    <td style={{ maxWidth: 260, whiteSpace: 'normal' }}>{c.descricao}</td>
                    <td><span style={{ fontSize: 11 }}>{TIPO_CONDICIONANTE_LABELS[c.tipo]}</span></td>
                    <td>{c.responsavel || <span className="text-muted">—</span>}</td>
                    <td>{formatDate(c.prazo)}</td>
                    <td><DiasRestantesBadge dias={c.diasRestantes} /></td>
                    <td><CondicionanteBadge status={c.status} /></td>
                    {podeGerenciar && (
                      <td>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {c.status === 'pendente' && (
                            <>
                              <button
                                className="btn btn-sm btn-outline"
                                style={{ borderColor: 'var(--color-success)', color: 'var(--color-success)' }}
                                onClick={() => marcarCumprida(processo.id, c.id)}
                                title="Marcar como cumprida"
                              >
                                ✓
                              </button>
                              <button
                                className="btn btn-sm btn-outline"
                                style={{ borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                                onClick={() => setDescumprirConfirm({ id: c.id, descricao: c.descricao })}
                                title="Marcar como descumprida"
                              >
                                ✗
                              </button>
                            </>
                          )}
                          {c.status === 'descumprida' && (
                            <>
                              <button
                                className="btn btn-sm btn-outline"
                                style={{ borderColor: 'var(--color-success)', color: 'var(--color-success)' }}
                                onClick={() => marcarCumprida(processo.id, c.id)}
                                title="Reverter para cumprida"
                              >
                                ✓ Cumprida
                              </button>
                              <button
                                className="btn btn-sm btn-outline"
                                style={{ borderColor: '#f59e0b', color: '#b45309' }}
                                onClick={() => {
                                  setAutoCondId(c.id);
                                  setAutoForm({
                                    tipoInfracao: 'Descumprimento de condicionante',
                                    gravidade: 'media' as Gravidade,
                                    descricao: c.descricao,
                                    valorMulta: String(MULTA_SUGERIDA['Descumprimento de condicionante']?.['media'] ?? ''),
                                  });
                                }}
                                title="Lavrar auto de infração"
                              >
                                ⚖️ Auto
                              </button>
                            </>
                          )}
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => openEdit(c)}
                            title="Editar"
                          >
                            ✎
                          </button>
                          <button
                            className="btn btn-sm btn-outline"
                            style={{ color: '#dc2626', borderColor: '#dc2626' }}
                            onClick={() => setDeleteCondConfirm({ id: c.id, descricao: c.descricao })}
                            title="Remover"
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
      )}

      {/* ── Tab: Histórico ── */}
      {tab === 'historico' && (
        <div className="detail-section">
          <h4>Histórico de Tramitação</h4>
          <div className="historico-list">
            {[...processo.historico].reverse().map((evt, i) => (
              <div key={i} className="historico-item">
                <div className="historico-dot" />
                <div>
                  <StatusProcessoBadge status={evt.status} />
                  <span className="historico-date">{formatDate(evt.data)}</span>
                  <span className="historico-user">{evt.usuario}</span>
                  {evt.observacao && <p className="historico-obs">{evt.observacao}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Modal: Avançar Fase ── */}
      {showAvancar && proximaFase && (
        <div className="modal-overlay" onClick={() => setShowAvancar(false)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{FASE_LABEL_ACAO[proximaFase]}</h2>
              <button className="modal-close" onClick={() => setShowAvancar(false)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 14, marginBottom: 12 }}>
                O processo <strong>{processo.numeroProtocolo}</strong> será movido para{' '}
                <strong>{STATUS_PROCESSO_LABELS[proximaFase]}</strong>.
              </p>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Observação</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Descreva o motivo ou ação realizada..."
                  value={obsAvanco}
                  onChange={e => setObsAvanco(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setShowAvancar(false)}>Cancelar</button>
                <button className="btn btn-primary" onClick={handleAvancar}>
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Editar Processo ── */}
      {showEditar && (
        <div className="modal-overlay" onClick={() => setShowEditar(false)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar Processo</h2>
              <button className="modal-close" onClick={() => setShowEditar(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label">Responsável Técnico</label>
                <select className="form-control" value={editResp} onChange={e => setEditResp(e.target.value)}>
                  {mockUsuarios.filter(u => ['tecnico','fiscal','gestor','admin'].includes(u.role)).map(u => (
                    <option key={u.id} value={u.id}>{u.nome} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Observação (registrada no histórico)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Opcional..."
                  value={editObs}
                  onChange={e => setEditObs(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setShowEditar(false)}>Cancelar</button>
                <button className="btn btn-primary" onClick={handleEditar}>Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Encerrar Processo ── */}
      {showEncerrar && (
        <div className="modal-overlay" onClick={() => setShowEncerrar(false)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Encerrar e Arquivar Processo</h2>
              <button className="modal-close" onClick={() => setShowEncerrar(false)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#166534' }}>
                <strong>Todas as condicionantes foram cumpridas.</strong><br />
                O processo <strong>{processo.numeroProtocolo}</strong> será arquivado com status <strong>Encerrado</strong>.
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Observação de encerramento</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Ex: Todas as obrigações cumpridas. Licença encerrada normalmente."
                  value={obsEncerramento}
                  onChange={e => setObsEncerramento(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setShowEncerrar(false)}>Cancelar</button>
                <button
                  className="btn btn-sm"
                  style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: 6 }}
                  onClick={handleEncerrar}
                >
                  Confirmar Encerramento
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Excluir Processo ── */}
      {showExcluir && (
        <div className="modal-overlay" onClick={() => setShowExcluir(false)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Excluir Processo</h2>
              <button className="modal-close" onClick={() => setShowExcluir(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-danger" style={{ marginBottom: 16 }}>
                <strong>Atenção:</strong> Esta ação é irreversível. Todas as condicionantes e histórico serão removidos.
              </div>
              <p style={{ fontSize: 14, marginBottom: 16 }}>
                Excluir: <strong>{processo.numeroProtocolo}</strong> — {empresa?.razaoSocial}
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setShowExcluir(false)}>Cancelar</button>
                <button
                  className="btn btn-primary"
                  style={{ background: '#dc2626', borderColor: '#dc2626' }}
                  onClick={() => deleteProcesso(processo.id)}
                >
                  Excluir Definitivamente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Descumprir condicionante ── */}
      {descumprirConfirm && (
        <div className="modal-overlay" onClick={() => setDescumprirConfirm(null)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirmar Descumprimento</h2>
              <button className="modal-close" onClick={() => setDescumprirConfirm(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-danger" style={{ marginBottom: 16 }}>
                <strong>Atenção:</strong> O processo será escalado para <strong>Fiscalização</strong> e o fiscal será notificado.
              </div>
              <p style={{ marginBottom: 16, fontSize: 14 }}>
                Condicionante: <strong>{descumprirConfirm.descricao}</strong>
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setDescumprirConfirm(null)}>Cancelar</button>
                <button className="btn btn-primary" style={{ background: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={handleDescumprir}>
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Remover condicionante ── */}
      {deleteCondConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteCondConfirm(null)}>
          <div className="modal-content modal-sm" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Remover Condicionante</h2>
              <button className="modal-close" onClick={() => setDeleteCondConfirm(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: 16, fontSize: 14 }}>
                Remover: <strong>{deleteCondConfirm.descricao}</strong>
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setDeleteCondConfirm(null)}>Cancelar</button>
                <button className="btn btn-primary" style={{ background: '#dc2626', borderColor: '#dc2626' }} onClick={handleDeleteCond}>
                  Remover
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
