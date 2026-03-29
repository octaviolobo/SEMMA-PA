import type {
  Empresa,
  Processo,
  AutoInfracao,
  NotificacaoInterna,
  Usuario,
} from '../types';

// ==========================================
//  Helpers
// ==========================================

export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatDate(iso: string): string {
  if (!iso) return '-';
  const part = iso.split('T')[0];
  const [y, m, d] = part.split('-');
  return `${d}/${m}/${y}`;
}

/** DD/MM/YYYY → YYYY-MM-DD (para salvar no modelo) */
export function brParaIso(br: string): string {
  const [d, m, y] = br.split('/');
  if (!d || !m || !y || y.length !== 4) return '';
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

/** Aplica máscara DD/MM/YYYY enquanto o usuário digita */
export function mascaraData(valor: string): string {
  const nums = valor.replace(/\D/g, '').slice(0, 8);
  if (nums.length <= 2) return nums;
  if (nums.length <= 4) return `${nums.slice(0, 2)}/${nums.slice(2)}`;
  return `${nums.slice(0, 2)}/${nums.slice(2, 4)}/${nums.slice(4)}`;
}

export function formatCnpj(cnpj: string): string {
  const d = cnpj.replace(/\D/g, '');
  if (d.length === 14)
    return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return cnpj;
}

/** Dias entre hoje e uma data ISO futura (negativo = vencido) */
export function diasAte(iso: string): number {
  const diff = new Date(iso).getTime() - new Date().getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/** Retorna uma data ISO = hoje + N dias (para manter milestones sempre válidos na demo) */
function daqui(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

// ==========================================
//  Usuários
// ==========================================

export const mockUsuarios: Usuario[] = [
  { id: 'u1', nome: 'Carlos Mendes',    email: 'admin@semma.pa.gov.br',      senha: 'admin123',    role: 'admin',     ativo: true },
  { id: 'u2', nome: 'Ana Paula Lima',   email: 'gestor@semma.pa.gov.br',     senha: 'gestor123',   role: 'gestor',    ativo: true },
  { id: 'u3', nome: 'Ricardo Sousa',    email: 'tecnico@semma.pa.gov.br',    senha: 'tecnico123',  role: 'tecnico',   ativo: true },
  { id: 'u4', nome: 'João Silva',       email: 'fiscal@semma.pa.gov.br',     senha: 'fiscal123',   role: 'fiscal',    ativo: true },
  { id: 'u6', nome: 'Marcos Oliveira',  email: 'fiscal2@semma.pa.gov.br',    senha: 'fiscal456',   role: 'fiscal',    ativo: true },
  { id: 'u5', nome: 'Fernanda Reis',    email: 'protocolo@semma.pa.gov.br',  senha: 'protocolo123',role: 'protocolo', ativo: true },
];

export const DEMO_CREDENTIALS = [
  { label: 'Admin',     email: 'admin@semma.pa.gov.br',      senha: 'admin123'     },
  { label: 'Gestor',    email: 'gestor@semma.pa.gov.br',     senha: 'gestor123'    },
  { label: 'Técnico',   email: 'tecnico@semma.pa.gov.br',    senha: 'tecnico123'   },
  { label: 'Fiscal 2',  email: 'fiscal2@semma.pa.gov.br',   senha: 'fiscal456'    },
  { label: 'Fiscal',    email: 'fiscal@semma.pa.gov.br',    senha: 'fiscal123'    },
  { label: 'Protocolo', email: 'protocolo@semma.pa.gov.br', senha: 'protocolo123' },
];

// ==========================================
//  Empresas
// ==========================================

export const mockEmpresas: Empresa[] = [
  {
    id: 'e1',
    razaoSocial: 'Mineração Xingu S.A.',
    cnpj: '12345678000190',
    endereco: 'Rod. PA-275, Km 18 - Zona Rural, Parauapebas/PA',
    email: 'ambiental@xingu.com.br',
    telefone: '(94) 3324-1500',
  },
  {
    id: 'e2',
    razaoSocial: 'AgroVerde Ltda',
    cnpj: '23456789000101',
    endereco: 'Ramal do Cedro, Km 4 - Zona Rural, Parauapebas/PA',
    email: 'contato@agroverde.com.br',
    telefone: '(94) 98811-2233',
  },
  {
    id: 'e3',
    razaoSocial: 'Madeireira Rio Norte Ltda',
    cnpj: '34567890000112',
    endereco: 'Av. dos Pioneiros, 940 - Industrial, Parauapebas/PA',
    email: 'licencas@rionorte.com.br',
    telefone: '(94) 3321-0088',
  },
  {
    id: 'e4',
    razaoSocial: 'Pecuária Santa Fé S/A',
    cnpj: '45678901000123',
    endereco: 'Fazenda Santa Fé - Zona Rural, Parauapebas/PA',
    email: 'gestao@santafe.agr.br',
    telefone: '(94) 99901-4455',
  },
  {
    id: 'e5',
    razaoSocial: 'EcoPack Embalagens S.A.',
    cnpj: '56789012000134',
    endereco: 'Distrito Industrial II, Lote 14, Parauapebas/PA',
    email: 'meio.ambiente@ecopack.ind.br',
    telefone: '(94) 3325-7766',
  },
  {
    id: 'e6',
    razaoSocial: 'Construtora Carajás Ltda',
    cnpj: '67890123000145',
    endereco: 'Rua das Castanheiras, 200 - Centro, Parauapebas/PA',
    email: 'engenharia@carajas.const.br',
    telefone: '(94) 3322-9900',
  },
];

// ==========================================
//  Autos de Infração (avulsos e vinculados)
// ==========================================

export const mockAutos: AutoInfracao[] = [
  {
    id: 'a1', numero: 'AI-2024-001122',
    tipoInfracao: 'Descarte irregular de resíduos', gravidade: 'grave',
    descricao: 'Descarte de resíduos sólidos industriais em área de APP às margens do Rio Sossego.',
    valorMulta: 50000, temDefesa: true, temRecurso: true,
    status: 'em_andamento', empresaId: 'e1', processoId: 'p1',
    criadoEm: '2024-06-10', responsavel: 'João Silva',
  },
  {
    id: 'a2', numero: 'AI-2025-003344',
    tipoInfracao: 'Descumprimento de condicionante', gravidade: 'media',
    descricao: 'Empresa não apresentou PGRSS no prazo estabelecido pela LO nº LO-2023-0018.',
    valorMulta: 5000, temDefesa: false, temRecurso: false,
    status: 'aberto', empresaId: 'e1', processoId: 'p1',
    criadoEm: '2025-02-14', responsavel: 'João Silva',
  },
  {
    id: 'a3', numero: 'AI-2024-002345',
    tipoInfracao: 'Supressão vegetal não autorizada', gravidade: 'grave',
    descricao: 'Supressão de 18 ha de vegetação nativa sem autorização prévia da SEMMA.',
    valorMulta: 100000, temDefesa: true, temRecurso: false,
    status: 'em_andamento', empresaId: 'e2', processoId: 'p2',
    criadoEm: '2024-01-22', responsavel: 'João Silva',
  },
  {
    id: 'a4', numero: 'AI-2024-004567',
    tipoInfracao: 'Poluição hídrica', gravidade: 'grave',
    descricao: 'Lançamento de efluentes sem tratamento no Igarapé Vermelho.',
    valorMulta: 150000, temDefesa: true, temRecurso: true,
    status: 'em_andamento', empresaId: 'e3', processoId: 'p3',
    criadoEm: '2024-03-05', responsavel: 'João Silva',
  },
];

// ==========================================
//  Processos (seed — origem: Empresa Digital)
// ==========================================

export const mockProcessos: Processo[] = [
  // ── p1: Mineração Xingu — LO em monitoramento com condicionante descumprida
  {
    id: 'p1',
    numeroProtocolo: 'SEMMA-2026-0042',
    tipo: 'LO',
    statusAtual: 'fiscalizacao',
    empresaId: 'e1',
    responsavelId: 'u3',
    origem: 'Empresa Digital',
    criadoEm: '2023-08-15',
    atualizadoEm: '2026-03-10',
    condicionantes: [
      {
        id: 'c1', processoId: 'p1', responsavel: 'Ricardo Sousa', tipo: 'obrigatoria' as const,
        descricao: 'Apresentar PGRSS — Plano de Gerenciamento de Resíduos Sólidos e de Serviços de Saúde',
        prazo: '2026-02-28', status: 'descumprida', diasRestantes: diasAte('2026-02-28'),
      },
      {
        id: 'c2', processoId: 'p1', responsavel: 'Ricardo Sousa', tipo: 'compensatoria' as const,
        descricao: 'Recuperação de APP degradada na margem do Rio Sossego — mínimo 5 ha',
        prazo: '2026-06-30', status: 'pendente', diasRestantes: diasAte('2026-06-30'),
      },
      {
        id: 'c3', processoId: 'p1', responsavel: 'Ricardo Sousa', tipo: 'obrigatoria' as const,
        descricao: 'Relatório trimestral de monitoramento de efluentes hídricos',
        prazo: daqui(7), status: 'pendente', diasRestantes: 7,
      },
    ],
    vistorias: [
      {
        id: 'v1', processoId: 'p1', responsavel: 'João Silva',
        laudo: 'Vistoria realizada na área de operação. Identificados pontos de descarte irregular de resíduos próximo à APP. Recomenda-se autuação imediata.',
        latitude: -6.0671, longitude: -49.9003, fotos: [], criadoEm: '2026-03-10',
      },
    ],
    licencas: [
      { id: 'l1', processoId: 'p1', numero: 'LO-2023-0042', tipo: 'LO', emissao: '2023-09-01', vencimento: '2025-09-01' },
    ],
    autos: mockAutos.filter(a => a.processoId === 'p1'),
    historico: [
      { status: 'protocolo',    data: '2023-08-15', usuario: 'Fernanda Reis', observacao: 'Processo recebido via Empresa Digital. Protocolo SEMMA-2026-0042 gerado.' },
      { status: 'analise',      data: '2023-08-22', usuario: 'Ricardo Sousa', observacao: 'Checklist de conformidade: 9/10 ✓. Parecer: Aprovado com 3 condicionantes.' },
      { status: 'vistoria',     data: '2023-08-30', usuario: 'João Silva',    observacao: 'Vistoria de campo realizada. Área conforme para emissão.' },
      { status: 'aprovacao',    data: '2023-09-01', usuario: 'Ana Paula Lima',observacao: 'LO emitida — LO-2023-0042. Válida até 01/09/2025.' },
      { status: 'monitoramento',data: '2023-09-02', usuario: 'Sistema',       observacao: '3 condicionantes cadastradas. Monitoramento iniciado.' },
      { status: 'fiscalizacao', data: '2026-03-10', usuario: 'Sistema',       observacao: 'Escalada automática: condicionante PGRSS descumprida. Fiscal João Silva notificado.' },
    ],
  },

  // ── p2: AgroVerde — LO em monitoramento, condicionante vencendo em 7 dias
  {
    id: 'p2',
    numeroProtocolo: 'SEMMA-2026-0051',
    tipo: 'LO',
    statusAtual: 'monitoramento',
    empresaId: 'e2',
    responsavelId: 'u3',
    origem: 'Empresa Digital',
    criadoEm: '2024-01-10',
    atualizadoEm: '2026-03-20',
    condicionantes: [
      {
        id: 'c4', processoId: 'p2', responsavel: 'Ricardo Sousa', tipo: 'preventiva' as const,
        descricao: 'Implantação de sistema de tratamento de efluentes da lavanderia industrial',
        prazo: daqui(1), status: 'pendente', diasRestantes: 1,
      },
      {
        id: 'c5', processoId: 'p2', responsavel: 'Ricardo Sousa', tipo: 'obrigatoria' as const,
        descricao: 'Cercamento e sinalização da Reserva Legal da propriedade',
        prazo: daqui(15), status: 'pendente', diasRestantes: 15,
      },
    ],
    vistorias: [],
    licencas: [
      { id: 'l2', processoId: 'p2', numero: 'LO-2024-0051', tipo: 'LO', emissao: '2024-02-01', vencimento: '2026-02-01' },
    ],
    autos: mockAutos.filter(a => a.processoId === 'p2'),
    historico: [
      { status: 'protocolo',    data: '2024-01-10', usuario: 'Fernanda Reis', observacao: 'Processo recebido via Empresa Digital.' },
      { status: 'analise',      data: '2024-01-18', usuario: 'Ricardo Sousa', observacao: 'Aprovado com 2 condicionantes.' },
      { status: 'vistoria',     data: '2024-01-25', usuario: 'João Silva',    observacao: 'Vistoria ok. Área adequada para operação.' },
      { status: 'aprovacao',    data: '2024-02-01', usuario: 'Ana Paula Lima',observacao: 'LO-2024-0051 emitida.' },
      { status: 'monitoramento',data: '2024-02-02', usuario: 'Sistema',       observacao: '2 condicionantes em monitoramento.' },
    ],
  },

  // ── p3: Madeireira Rio Norte — fiscalização ativa
  {
    id: 'p3',
    numeroProtocolo: 'SEMMA-2025-0033',
    tipo: 'ASV',
    statusAtual: 'fiscalizacao',
    empresaId: 'e3',
    responsavelId: 'u4',
    origem: 'Empresa Digital',
    criadoEm: '2023-11-05',
    atualizadoEm: '2026-01-15',
    condicionantes: [
      {
        id: 'c6', processoId: 'p3', responsavel: 'João Silva', tipo: 'compensatoria' as const,
        descricao: 'Reposição florestal obrigatória — plantio de 3.000 mudas nativas',
        prazo: '2025-11-05', status: 'descumprida', diasRestantes: diasAte('2025-11-05'),
      },
    ],
    vistorias: [],
    licencas: [
      { id: 'l3', processoId: 'p3', numero: 'ASV-2023-0033', tipo: 'ASV', emissao: '2023-12-01', vencimento: '2024-12-01' },
    ],
    autos: mockAutos.filter(a => a.processoId === 'p3'),
    historico: [
      { status: 'protocolo',    data: '2023-11-05', usuario: 'Fernanda Reis', observacao: 'Processo recebido via Empresa Digital.' },
      { status: 'analise',      data: '2023-11-12', usuario: 'Ricardo Sousa', observacao: 'ASV aprovada com obrigação de reposição.' },
      { status: 'aprovacao',    data: '2023-12-01', usuario: 'Ana Paula Lima',observacao: 'ASV-2023-0033 emitida.' },
      { status: 'monitoramento',data: '2023-12-02', usuario: 'Sistema',       observacao: 'Condicionante de reposição florestal cadastrada.' },
      { status: 'fiscalizacao', data: '2026-01-15', usuario: 'Sistema',       observacao: 'Escalada automática: reposição florestal não realizada no prazo.' },
    ],
  },

  // ── p4: Pecuária Santa Fé — LAR em monitoramento, todos cumpridos
  {
    id: 'p4',
    numeroProtocolo: 'SEMMA-2025-0071',
    tipo: 'LAR',
    statusAtual: 'monitoramento',
    empresaId: 'e4',
    responsavelId: 'u3',
    origem: 'Empresa Digital',
    criadoEm: '2025-03-10',
    atualizadoEm: '2025-09-01',
    condicionantes: [
      {
        id: 'c7', processoId: 'p4', responsavel: 'Ricardo Sousa', tipo: 'preventiva' as const,
        descricao: 'Implantação de fossas sépticas e sistema de drenagem das instalações',
        prazo: '2025-09-01', status: 'cumprida', diasRestantes: diasAte('2025-09-01'),
      },
      {
        id: 'c8', processoId: 'p4', responsavel: 'Ricardo Sousa', tipo: 'obrigatoria' as const,
        descricao: 'Cadastro no CAR — Cadastro Ambiental Rural',
        prazo: '2025-06-30', status: 'cumprida', diasRestantes: diasAte('2025-06-30'),
      },
    ],
    vistorias: [],
    licencas: [
      { id: 'l4', processoId: 'p4', numero: 'LAR-2025-0071', tipo: 'LAR', emissao: '2025-04-01', vencimento: '2027-04-01' },
    ],
    autos: [],
    historico: [
      { status: 'protocolo',    data: '2025-03-10', usuario: 'Fernanda Reis', observacao: 'Processo recebido via Empresa Digital.' },
      { status: 'analise',      data: '2025-03-18', usuario: 'Ricardo Sousa', observacao: 'Aprovado com 2 condicionantes.' },
      { status: 'aprovacao',    data: '2025-04-01', usuario: 'Ana Paula Lima',observacao: 'LAR-2025-0071 emitida.' },
      { status: 'monitoramento',data: '2025-04-02', usuario: 'Sistema',       observacao: 'Condicionantes em monitoramento.' },
    ],
  },

  // ── p5: EcoPack — LI em análise (Fiscal 2: Marcos Oliveira)
  {
    id: 'p5',
    numeroProtocolo: 'SEMMA-2026-0088',
    tipo: 'LI',
    statusAtual: 'analise',
    empresaId: 'e5',
    responsavelId: 'u6',
    origem: 'Empresa Digital',
    criadoEm: '2026-02-20',
    atualizadoEm: '2026-03-01',
    condicionantes: [],
    vistorias: [],
    licencas: [],
    autos: [],
    historico: [
      { status: 'protocolo', data: '2026-02-20', usuario: 'Fernanda Reis', observacao: 'Processo recebido via Empresa Digital.' },
      { status: 'analise',   data: '2026-03-01', usuario: 'Ricardo Sousa', observacao: 'Em análise técnica. Documentação sob avaliação.' },
    ],
  },

  // ── p6: Construtora Carajás — LP em vistoria (Fiscal 2: Marcos Oliveira)
  {
    id: 'p6',
    numeroProtocolo: 'SEMMA-2026-0095',
    tipo: 'LP',
    statusAtual: 'vistoria',
    empresaId: 'e6',
    responsavelId: 'u6',
    origem: 'Empresa Digital',
    criadoEm: '2026-03-05',
    atualizadoEm: '2026-03-18',
    condicionantes: [],
    vistorias: [],
    licencas: [],
    autos: [],
    historico: [
      { status: 'protocolo', data: '2026-03-05', usuario: 'Fernanda Reis', observacao: 'Processo recebido via Empresa Digital.' },
      { status: 'analise',   data: '2026-03-12', usuario: 'Ricardo Sousa', observacao: 'Checklist aprovado. Aguardando vistoria de campo.' },
      { status: 'vistoria',  data: '2026-03-18', usuario: 'João Silva',    observacao: 'Vistoria agendada para 28/03/2026.' },
    ],
  },
];

// ==========================================
//  Notificações iniciais
// ==========================================

export const mockNotificacoes: NotificacaoInterna[] = [
  {
    id: 'n1', tipo: 'condicionante_descumprida', urgente: true, lida: false,
    titulo: 'Condicionante descumprida — SEMMA-2026-0042',
    mensagem: 'PGRSS não apresentado. Processo escalado automaticamente para Fiscalização. Fiscal João Silva notificado.',
    dataGeracao: '2026-03-10', processoId: 'p1', condicionanteId: 'c1', numeroProtocolo: 'SEMMA-2026-0042',
  },
  {
    id: 'n2', tipo: 'escalada_fiscalizacao', urgente: true, lida: false,
    titulo: 'Escalada para Fiscalização — SEMMA-2025-0033',
    mensagem: 'Madeireira Rio Norte: reposição florestal não realizada no prazo. Auto de infração pendente.',
    dataGeracao: '2026-01-15', processoId: 'p3', numeroProtocolo: 'SEMMA-2025-0033',
  },
  {
    id: 'n3', tipo: 'condicionante_vencendo', urgente: true, lida: false,
    titulo: 'Condicionante vence em 7 dias — SEMMA-2026-0051',
    mensagem: 'AgroVerde Ltda: implantação de sistema de tratamento de efluentes vence em 02/04/2026.',
    dataGeracao: '2026-03-26', processoId: 'p2', condicionanteId: 'c4', numeroProtocolo: 'SEMMA-2026-0051',
  },
  {
    id: 'n4', tipo: 'condicionante_vencendo', urgente: false, lida: false,
    titulo: 'Condicionante vence em 6 dias — SEMMA-2026-0042',
    mensagem: 'Mineração Xingu: relatório trimestral de efluentes vence em 01/04/2026.',
    dataGeracao: '2026-03-26', processoId: 'p1', condicionanteId: 'c3', numeroProtocolo: 'SEMMA-2026-0042',
  },
  {
    id: 'n5', tipo: 'licenca_vencendo', urgente: false, lida: true,
    titulo: 'Licença vencida — LO-2024-0051',
    mensagem: 'AgroVerde Ltda: LO-2024-0051 venceu em 01/02/2026. Renovação pendente.',
    dataGeracao: '2026-02-01', processoId: 'p2', numeroProtocolo: 'SEMMA-2026-0051',
  },
  {
    id: 'n6', tipo: 'auto_lavrado', urgente: false, lida: true,
    titulo: 'Auto de Infração lavrado — AI-2025-003344',
    mensagem: 'Mineração Xingu S.A.: AI-2025-003344 — Descumprimento de condicionante. Multa: R$ 5.000,00.',
    dataGeracao: '2025-02-14', processoId: 'p1', numeroProtocolo: 'SEMMA-2026-0042',
  },
];

// ==========================================
//  Lookups
// ==========================================

export function getEmpresaById(id: string): Empresa | undefined {
  return mockEmpresas.find(e => e.id === id);
}

export function buscarEmpresaPorCnpj(cnpj: string): Empresa | undefined {
  const clean = cnpj.replace(/\D/g, '');
  return mockEmpresas.find(e => e.cnpj.replace(/\D/g, '') === clean);
}

export function getProcessosByEmpresa(empresaId: string): Processo[] {
  return mockProcessos.filter(p => p.empresaId === empresaId);
}

export function getAutosByEmpresa(empresaId: string): AutoInfracao[] {
  return mockAutos.filter(a => a.empresaId === empresaId);
}

export function calcularDebitoTotal(empresaId: string): number {
  return getAutosByEmpresa(empresaId)
    .filter(a => a.status !== 'encerrado')
    .reduce((sum, a) => sum + a.valorMulta, 0);
}
