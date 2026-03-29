import type { UserRole, Processo } from '../types';

// ── O que cada role pode ver/fazer ───────────────────────────────────────────
//
//  protocolo  → só vê processos em estágio 'protocolo'. Dashboard limitado.
//  tecnico    → vê processos onde é responsável. Condicionantes + Processos.
//  fiscal     → vê processos onde é responsável. Fiscalização + seus processos.
//  gestor     → vê tudo. Não pode acessar config de sistema.
//  admin      → vê tudo. Sem restrições.
//
// Isolamento de fiscal: fiscal A NÃO vê processos do fiscal B.
// Isolamento de técnico: idem.

export type NavItem =
  | 'dashboard'
  | 'processos'
  | 'condicionantes'
  | 'fiscalizacao'
  | 'ficha'
  | 'notificacoes';

/** Links visíveis no sidebar para cada role */
export const NAV_POR_ROLE: Record<UserRole, NavItem[]> = {
  protocolo: ['dashboard', 'processos', 'notificacoes'],
  tecnico:   ['dashboard', 'processos', 'condicionantes', 'notificacoes'],
  fiscal:    ['dashboard', 'processos', 'condicionantes', 'fiscalizacao', 'notificacoes'],
  gestor:    ['dashboard', 'processos', 'condicionantes', 'fiscalizacao', 'ficha', 'notificacoes'],
  admin:     ['dashboard', 'processos', 'condicionantes', 'fiscalizacao', 'ficha', 'notificacoes'],
};

/** Roles que podem acessar uma determinada rota */
export const ROTA_ROLES: Record<NavItem, UserRole[]> = {
  dashboard:      ['admin', 'gestor', 'tecnico', 'fiscal', 'protocolo'],
  processos:      ['admin', 'gestor', 'tecnico', 'fiscal', 'protocolo'],
  condicionantes: ['admin', 'gestor', 'tecnico', 'fiscal'],
  fiscalizacao:   ['admin', 'gestor', 'fiscal'],
  ficha:          ['admin', 'gestor'],
  notificacoes:   ['admin', 'gestor', 'tecnico', 'fiscal', 'protocolo'],
};

/** Verifica se um role pode acessar uma rota */
export function podeAcessar(role: UserRole, rota: NavItem): boolean {
  return ROTA_ROLES[rota].includes(role);
}

/** Filtra processos de acordo com a role + userId do usuário logado */
export function filtrarProcessosPorAcesso(
  processos: Processo[],
  role: UserRole,
  userId: string,
): Processo[] {
  switch (role) {
    case 'admin':
    case 'gestor':
      return processos; // vê tudo

    case 'fiscal':
      // fiscal só vê processos onde ele é o responsável
      return processos.filter(p => p.responsavelId === userId);

    case 'tecnico':
      // técnico só vê processos onde ele é o responsável
      return processos.filter(p => p.responsavelId === userId);

    case 'protocolo':
      // protocolo vê apenas processos no estágio inicial
      return processos.filter(p => p.statusAtual === 'protocolo');

    default:
      return [];
  }
}

/** Pode editar condicionantes (criar/editar/deletar) */
export function podeEditarCondicionantes(role: UserRole): boolean {
  return ['admin', 'gestor', 'tecnico'].includes(role);
}

/** Pode lavrar auto de infração */
export function podeLavrarAuto(role: UserRole): boolean {
  return ['admin', 'gestor', 'fiscal'].includes(role);
}

/** Pode ver Ficha do Contribuinte completa */
export function podeFichaCompleta(role: UserRole): boolean {
  return ['admin', 'gestor'].includes(role);
}
