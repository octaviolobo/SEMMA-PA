import { useState } from 'react';
import { formatCurrency, formatDate, formatCpfCnpj } from '../../../data/mockData';
import type { Devedor, StatusDevedor } from '../../../types';
import { StatusDevedorBadge, GravidadeBadge } from '../../../components/ui/StatusBadge';
import Modal from '../../../components/ui/Modal';
import { useData } from '../../../context/DataContext';

export default function PesquisaPanel() {
  const { devedores } = useData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusDevedor | ''>('');
  const [selected, setSelected] = useState<Devedor | null>(null);

  const filtered = devedores.filter(d => {
    const matchSearch = !search ||
      d.nome.toLowerCase().includes(search.toLowerCase()) ||
      d.cpfCnpj.replace(/\D/g, '').includes(search.replace(/\D/g, '')) ||
      d.infracoes.some(i => i.numeroAuto.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = !statusFilter || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="pesquisa-panel">
      <div className="panel-card">
        <h3>Pesquisa Interna</h3>
        <div className="search-filters">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por nome, CPF/CNPJ ou n° do auto..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as StatusDevedor | '')}
          >
            <option value="">Todos os status</option>
            <option value="devedor">Devedor</option>
            <option value="regular">Regular</option>
            <option value="pendente">Pendente</option>
          </select>
        </div>

        <div className="search-results-count">
          {filtered.length} registro(s) encontrado(s)
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF/CNPJ</th>
                <th>Status</th>
                <th>Infrações</th>
                <th>Débito Total</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d.id}>
                  <td><strong>{d.nome}</strong></td>
                  <td>{formatCpfCnpj(d.cpfCnpj)}</td>
                  <td><StatusDevedorBadge status={d.status} /></td>
                  <td>{d.infracoes.length}</td>
                  <td>{formatCurrency(d.valorTotalDebito)}</td>
                  <td>
                    <button className="btn btn-sm btn-outline" onClick={() => setSelected(d)}>
                      Detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.nome || ''}
        size="lg"
      >
        {selected && <DevedorDetail devedor={selected} />}
      </Modal>
    </div>
  );
}

function DevedorDetail({ devedor }: { devedor: Devedor }) {
  return (
    <div className="devedor-detail">
      <div className="detail-grid">
        <div className="detail-section">
          <h4>Dados Pessoais</h4>
          <div className="detail-field"><label>Nome:</label> <span>{devedor.nome}</span></div>
          <div className="detail-field"><label>CPF/CNPJ:</label> <span>{devedor.cpfCnpj}</span></div>
          <div className="detail-field"><label>Endereço:</label> <span>{devedor.endereco}</span></div>
          {devedor.email && <div className="detail-field"><label>Email:</label> <span>{devedor.email}</span></div>}
          {devedor.telefone && <div className="detail-field"><label>Telefone:</label> <span>{devedor.telefone}</span></div>}
          <div className="detail-field"><label>Status:</label> <StatusDevedorBadge status={devedor.status} /></div>
          <div className="detail-field"><label>Débito Total:</label> <span className="text-danger">{formatCurrency(devedor.valorTotalDebito)}</span></div>
        </div>
      </div>

      <div className="detail-section">
        <h4>Autos de Infração ({devedor.infracoes.length})</h4>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>N° Auto</th>
                <th>Data</th>
                <th>Tipo</th>
                <th>Gravidade</th>
                <th>Valor</th>
                <th>Defesa</th>
                <th>Recurso</th>
                <th>Ação Judicial</th>
                <th>Processo SEI</th>
              </tr>
            </thead>
            <tbody>
              {devedor.infracoes.map(inf => (
                <tr key={inf.id}>
                  <td><strong>{inf.numeroAuto}</strong></td>
                  <td>{formatDate(inf.dataAutuacao)}</td>
                  <td>{inf.tipoInfracao}</td>
                  <td><GravidadeBadge gravidade={inf.gravidade} /></td>
                  <td>{formatCurrency(inf.valor)}</td>
                  <td>{inf.temDefesa ? 'Sim' : 'Não'}</td>
                  <td>{inf.temRecurso ? 'Sim' : 'Não'}</td>
                  <td>{inf.temAcaoJudicial ? inf.numeroProcessoJudicial : 'Não'}</td>
                  <td>{inf.numeroProcessoSei || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {devedor.licencas.length > 0 && (
        <div className="detail-section">
          <h4>Licenças Ambientais ({devedor.licencas.length})</h4>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>N° Processo</th>
                  <th>Tipo</th>
                  <th>Fase</th>
                  <th>Status</th>
                  <th>Emissão</th>
                  <th>Vencimento</th>
                </tr>
              </thead>
              <tbody>
                {devedor.licencas.map(lic => (
                  <tr key={lic.id}>
                    <td><strong>{lic.numeroProcesso}</strong></td>
                    <td>{lic.tipo}</td>
                    <td>{lic.fase}</td>
                    <td>
                      <span className={`badge badge-lic-${lic.status}`}>
                        {lic.status === 'ativa' ? 'Ativa' :
                         lic.status === 'vencida' ? 'Vencida' :
                         lic.status === 'em_analise' ? 'Em Análise' : 'Indeferida'}
                      </span>
                    </td>
                    <td>{lic.dataEmissao ? formatDate(lic.dataEmissao) : '-'}</td>
                    <td>{lic.dataVencimento ? formatDate(lic.dataVencimento) : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
