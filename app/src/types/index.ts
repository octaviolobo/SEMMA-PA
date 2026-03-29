// ==========================================
//  SEMMA-PA — Tipos do domínio
// ==========================================

export type TipoLicenca = 'LP' | 'LI' | 'LO' | 'LAR' | 'ASV';

export type StatusProcesso =
  | 'protocolo'
  | 'analise'
  | 'vistoria'
  | 'aprovacao'
  | 'monitoramento'
  | 'fiscalizacao'
  | 'encerrado';

export type StatusCondicionante = 'pendente' | 'cumprida' | 'vencida' | 'descumprida';

export type TipoCondicionante = 'preventiva' | 'obrigatoria' | 'compensatoria';

export type Gravidade = 'leve' | 'media' | 'grave';

export type StatusAuto = 'aberto' | 'em_andamento' | 'encerrado';

export type UserRole = 'admin' | 'gestor' | 'tecnico' | 'fiscal' | 'protocolo';

export type TipoNotificacao =
  | 'condicionante_vencendo'
  | 'condicionante_descumprida'
  | 'escalada_fiscalizacao'
  | 'licenca_vencendo'
  | 'auto_lavrado'
  | 'geral';

// ---------- Label maps ----------

export const STATUS_PROCESSO_LABELS: Record<StatusProcesso, string> = {
  protocolo:     'Protocolo',
  analise:       'Análise Técnica',
  vistoria:      'Vistoria de Campo',
  aprovacao:     'Aprovação',
  monitoramento: 'Monitoramento',
  fiscalizacao:  'Fiscalização',
  encerrado:     'Encerrado',
};

export const STATUS_PROCESSO_ORDER: StatusProcesso[] = [
  'protocolo', 'analise', 'vistoria', 'aprovacao',
  'monitoramento', 'fiscalizacao', 'encerrado',
];

export const STATUS_CONDICIONANTE_LABELS: Record<StatusCondicionante, string> = {
  pendente:    'Pendente',
  cumprida:    'Cumprida',
  vencida:     'Vencida',
  descumprida: 'Descumprida',
};

export const TIPO_CONDICIONANTE_LABELS: Record<TipoCondicionante, string> = {
  preventiva:    'Preventiva',
  obrigatoria:   'Obrigatória',
  compensatoria: 'Compensatória',
};

export const GRAVIDADE_LABELS: Record<Gravidade, string> = {
  leve:  'Leve',
  media: 'Média',
  grave: 'Grave',
};

export const TIPO_LICENCA_LABELS: Record<TipoLicenca, string> = {
  LP:  'Licença Prévia',
  LI:  'Licença de Instalação',
  LO:  'Licença de Operação',
  LAR: 'Licença Ambiental Rural',
  ASV: 'Autorização de Supressão Vegetal',
};

// ---------- Multa sugerida por tipo + gravidade ----------

export const MULTA_SUGERIDA: Record<string, Record<Gravidade, number>> = {
  'Descarte irregular de resíduos':   { leve: 500,  media: 5000,  grave: 50000  },
  'Supressão vegetal não autorizada': { leve: 1000, media: 10000, grave: 100000 },
  'Funcionamento sem licença':        { leve: 800,  media: 8000,  grave: 50000  },
  'Poluição hídrica':                 { leve: 1500, media: 15000, grave: 150000 },
  'Queimada não autorizada':          { leve: 1000, media: 10000, grave: 50000  },
  'Descumprimento de condicionante':  { leve: 500,  media: 5000,  grave: 30000  },
  'Emissão atmosférica irregular':    { leve: 700,  media: 7000,  grave: 40000  },
  'Outros':                           { leve: 500,  media: 3000,  grave: 20000  },
};

export const TIPOS_INFRACAO = Object.keys(MULTA_SUGERIDA);

// ---------- Entidades ----------

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  senha: string;
  role: UserRole;
  ativo: boolean;
}

export interface Empresa {
  id: string;
  razaoSocial: string;
  cnpj: string;
  endereco: string;
  email?: string;
  telefone?: string;
}

export interface Condicionante {
  id: string;
  descricao: string;
  prazo: string;
  status: StatusCondicionante;
  tipo: TipoCondicionante;
  responsavel?: string;
  processoId: string;
  diasRestantes: number;
}

export interface Vistoria {
  id: string;
  laudo: string;
  latitude?: number;
  longitude?: number;
  fotos: string[];
  criadoEm: string;
  responsavel: string;
  processoId: string;
}

export interface Licenca {
  id: string;
  numero: string;
  tipo: TipoLicenca;
  emissao: string;
  vencimento: string;
  pdfUrl?: string;
  processoId: string;
}

export interface AutoInfracao {
  id: string;
  numero: string;
  tipoInfracao: string;
  gravidade: Gravidade;
  descricao: string;
  valorMulta: number;
  temDefesa: boolean;
  temRecurso: boolean;
  status: StatusAuto;
  empresaId: string;
  processoId?: string;
  criadoEm: string;
  responsavel: string;
}

export interface HistoricoEvento {
  status: StatusProcesso;
  data: string;
  usuario: string;
  observacao?: string;
}

export interface Processo {
  id: string;
  numeroProtocolo: string;
  tipo: TipoLicenca;
  statusAtual: StatusProcesso;
  empresaId: string;
  responsavelId: string;
  condicionantes: Condicionante[];
  vistorias: Vistoria[];
  licencas: Licenca[];
  autos: AutoInfracao[];
  historico: HistoricoEvento[];
  criadoEm: string;
  atualizadoEm: string;
  origem: string;
}

export interface NotificacaoInterna {
  id: string;
  tipo: TipoNotificacao;
  titulo: string;
  mensagem: string;
  urgente: boolean;
  lida: boolean;
  dataGeracao: string;
  processoId?: string;
  condicionanteId?: string;
  numeroProtocolo?: string;
}
