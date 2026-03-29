import { useState, useCallback } from 'react';
import type { Gravidade } from '../../../types';
import { useData } from '../../../context/DataContext';
import { useAuth } from '../../../context/AuthContext';
import { consultarCpfCnpj, type DadosCadastrais } from '../../../data/apiBrasilMock';

export default function CadastroPanel() {
  const { addAuto, buscarDevedorPorDocumento } = useData();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    nome: '',
    cpfCnpj: '',
    endereco: '',
    email: '',
    telefone: '',
    numeroAuto: '',
    dataAutuacao: '',
    tipoInfracao: '',
    descricao: '',
    gravidade: 'media' as Gravidade,
    valor: '',
    numeroProcessoSei: '',
    numeroProcessoSul: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [lookupStatus, setLookupStatus] = useState<'idle' | 'loading' | 'found' | 'not_found' | 'existing'>('idle');
  const [lookupData, setLookupData] = useState<DadosCadastrais | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCpfCnpjBlur = useCallback(async () => {
    const cleaned = formData.cpfCnpj.replace(/\D/g, '');
    if (cleaned.length !== 11 && cleaned.length !== 14) return;

    setLookupStatus('loading');

    // Primeiro verifica se já existe no sistema
    const existing = buscarDevedorPorDocumento(cleaned);
    if (existing) {
      setLookupStatus('existing');
      setLookupData(null);
      setFormData(prev => ({
        ...prev,
        nome: existing.nome,
        endereco: existing.endereco,
        email: existing.email || '',
        telefone: existing.telefone || '',
      }));
      return;
    }

    // Consulta a "APIBrasil" (mock)
    const dados = await consultarCpfCnpj(cleaned);

    if (dados) {
      setLookupStatus('found');
      setLookupData(dados);
      setFormData(prev => ({
        ...prev,
        nome: dados.nome,
        endereco: dados.endereco,
        email: dados.email || '',
        telefone: dados.telefone || '',
      }));
    } else {
      setLookupStatus('not_found');
      setLookupData(null);
    }
  }, [formData.cpfCnpj, buscarDevedorPorDocumento]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    addAuto(
      {
        nome: formData.nome,
        cpfCnpj: formData.cpfCnpj,
        endereco: formData.endereco,
        email: formData.email || undefined,
        telefone: formData.telefone || undefined,
        numeroAuto: formData.numeroAuto,
        dataAutuacao: formData.dataAutuacao,
        tipoInfracao: formData.tipoInfracao,
        descricao: formData.descricao,
        gravidade: formData.gravidade,
        valor: parseFloat(formData.valor),
        numeroProcessoSei: formData.numeroProcessoSei || undefined,
        numeroProcessoSul: formData.numeroProcessoSul || undefined,
      },
      user?.nome || 'Sistema'
    );

    setSubmitted(true);
    setFormData({
      nome: '', cpfCnpj: '', endereco: '', email: '', telefone: '',
      numeroAuto: '', dataAutuacao: '', tipoInfracao: '', descricao: '',
      gravidade: 'media', valor: '', numeroProcessoSei: '', numeroProcessoSul: '',
    });
    setLookupStatus('idle');
    setLookupData(null);

    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div className="cadastro-panel">
      <div className="panel-card">
        <h3>Novo Auto de Infração</h3>
        <p className="text-muted">Cadastre um novo auto de infração no sistema.</p>

        {submitted && (
          <div className="alert alert-success fade-in">
            Auto de infração cadastrado com sucesso! O registro já está disponível em Pesquisa e Processos.
          </div>
        )}

        <form onSubmit={handleSubmit} className="cadastro-form">
          <fieldset>
            <legend>Dados do Autuado</legend>

            <div className="form-row">
              <div className="form-group">
                <label>CPF / CNPJ *</label>
                <div className="input-with-status">
                  <input
                    name="cpfCnpj"
                    value={formData.cpfCnpj}
                    onChange={handleChange}
                    onBlur={handleCpfCnpjBlur}
                    placeholder="Digite e saia do campo para consultar..."
                    required
                  />
                  {lookupStatus === 'loading' && (
                    <span className="input-status loading">Consultando Receita Federal...</span>
                  )}
                </div>
              </div>
            </div>

            {lookupStatus === 'found' && lookupData && (
              <div className="alert alert-api-success fade-in">
                <strong>Dados encontrados na Receita Federal (APIBrasil)</strong>
                <span className="api-badge">Tipo: {lookupData.tipo === 'PF' ? 'Pessoa Física' : 'Pessoa Jurídica'}</span>
                <span className="api-badge">Situação: {lookupData.situacao}</span>
                <p>Os campos abaixo foram preenchidos automaticamente. Confira e ajuste se necessário.</p>
              </div>
            )}

            {lookupStatus === 'existing' && (
              <div className="alert alert-info fade-in">
                <strong>Autuado já cadastrado no sistema.</strong>
                <p>Os dados foram preenchidos a partir do cadastro existente. A nova infração será vinculada a este registro.</p>
              </div>
            )}

            {lookupStatus === 'not_found' && (
              <div className="alert alert-warning fade-in">
                <strong>CPF/CNPJ não encontrado na base de dados.</strong>
                <p>Preencha os dados manualmente.</p>
              </div>
            )}

            <div className="form-row">
              <div className="form-group form-group-wide">
                <label>Nome Completo / Razão Social *</label>
                <input
                  name="nome"
                  value={formData.nome}
                  onChange={handleChange}
                  required
                  className={lookupStatus === 'found' || lookupStatus === 'existing' ? 'input-filled' : ''}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group form-group-wide">
                <label>Endereço *</label>
                <input
                  name="endereco"
                  value={formData.endereco}
                  onChange={handleChange}
                  required
                  className={lookupStatus === 'found' || lookupStatus === 'existing' ? 'input-filled' : ''}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={lookupStatus === 'found' || lookupStatus === 'existing' ? 'input-filled' : ''}
                />
              </div>
              <div className="form-group">
                <label>Telefone</label>
                <input
                  name="telefone"
                  value={formData.telefone}
                  onChange={handleChange}
                  placeholder="(00) 00000-0000"
                  className={lookupStatus === 'found' || lookupStatus === 'existing' ? 'input-filled' : ''}
                />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend>Dados do Auto de Infração</legend>
            <div className="form-row">
              <div className="form-group">
                <label>N° do Auto *</label>
                <input name="numeroAuto" value={formData.numeroAuto} onChange={handleChange} placeholder="AI-2025-XXXXXX" required />
              </div>
              <div className="form-group">
                <label>Data de Autuação *</label>
                <input name="dataAutuacao" type="date" value={formData.dataAutuacao} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Tipo de Infração *</label>
                <select name="tipoInfracao" value={formData.tipoInfracao} onChange={handleChange} required>
                  <option value="">Selecione...</option>
                  <option value="Desmatamento ilegal">Desmatamento ilegal</option>
                  <option value="Poluição hídrica">Poluição hídrica</option>
                  <option value="Queimada não autorizada">Queimada não autorizada</option>
                  <option value="Transporte ilegal de madeira">Transporte ilegal de madeira</option>
                  <option value="Emissão atmosférica irregular">Emissão atmosférica irregular</option>
                  <option value="Poda irregular">Poda irregular</option>
                  <option value="Supressão vegetal não autorizada">Supressão vegetal não autorizada</option>
                  <option value="Funcionamento sem licença">Funcionamento sem licença</option>
                  <option value="Armazenamento irregular de agrotóxicos">Armazenamento irregular de agrotóxicos</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
              <div className="form-group">
                <label>Gravidade *</label>
                <select name="gravidade" value={formData.gravidade} onChange={handleChange} required>
                  <option value="leve">Leve</option>
                  <option value="media">Média</option>
                  <option value="grave">Grave</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group form-group-wide">
                <label>Descrição *</label>
                <textarea name="descricao" value={formData.descricao} onChange={handleChange} rows={3} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Valor da Multa (R$) *</label>
                <input name="valor" type="number" step="0.01" value={formData.valor} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>N° Processo SEI</label>
                <input name="numeroProcessoSei" value={formData.numeroProcessoSei} onChange={handleChange} placeholder="SEI-2025/XXXXX" />
              </div>
              <div className="form-group">
                <label>N° Processo SUL</label>
                <input name="numeroProcessoSul" value={formData.numeroProcessoSul} onChange={handleChange} placeholder="SUL-2025/XXXXX" />
              </div>
            </div>
          </fieldset>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-lg">
              Cadastrar Auto de Infração
            </button>
          </div>

          <div className="cadastro-hint">
            <strong>CPFs para teste de auto-complete:</strong> 111.222.333-44 | 555.666.777-88
            <br />
            <strong>CNPJs para teste:</strong> 33.344.455/0001-66 | 77.788.899/0001-55
          </div>
        </form>
      </div>
    </div>
  );
}
