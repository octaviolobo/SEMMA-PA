import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Empresa, Processo, AutoInfracao, Condicionante, NotificacaoInterna, Gravidade, StatusAuto, TipoCondicionante } from '../types';
import {
  mockEmpresas, mockProcessos, mockAutos, mockNotificacoes,
  getAutosByEmpresa, calcularDebitoTotal, diasAte,
} from '../data/mockData';

interface NovoAutoPayload {
  empresaId: string;
  processoId?: string;
  tipoInfracao: string;
  gravidade: Gravidade;
  descricao: string;
  valorMulta: number;
  responsavel: string;
}

export interface CondicionantePayload {
  descricao: string;
  prazo: string;
  tipo: TipoCondicionante;
  responsavel: string;
}

export interface NovoProcessoPayload {
  empresaId: string;
  novaEmpresa?: {
    razaoSocial: string;
    cnpj: string;
    endereco: string;
    email?: string;
    telefone?: string;
  };
  tipo: import('../types').TipoLicenca;
  responsavelId: string;
  origem: 'Empresa Digital' | 'Protocolo Físico';
  observacao?: string;
}

interface DataContextType {
  empresas: Empresa[];
  processos: Processo[];
  autos: AutoInfracao[];
  notificacoes: NotificacaoInterna[];
  // processos
  getProcessoById: (id: string) => Processo | undefined;
  getProcessosByEmpresa: (empresaId: string) => Processo[];
  // empresas
  getEmpresaById: (id: string) => Empresa | undefined;
  buscarEmpresaPorCnpj: (cnpj: string) => Empresa | undefined;
  // autos
  getAutosByEmpresa: (empresaId: string) => AutoInfracao[];
  calcularDebitoTotal: (empresaId: string) => number;
  addAuto: (payload: NovoAutoPayload) => void;
  // processos
  addProcesso: (payload: NovoProcessoPayload) => string;
  avancarFase: (processoId: string, novoStatus: import('../types').StatusProcesso, observacao: string, usuario: string) => void;
  updateProcesso: (processoId: string, patch: { responsavelId?: string; observacao?: string }) => void;
  deleteProcesso: (processoId: string) => void;
  // condicionantes — CRUD
  addCondicionante: (processoId: string, payload: CondicionantePayload) => void;
  updateCondicionante: (processoId: string, condId: string, payload: CondicionantePayload) => void;
  deleteCondicionante: (processoId: string, condId: string) => void;
  marcarCumprida: (processoId: string, condId: string) => void;
  marcarPendente: (processoId: string, condId: string) => void;
  descumprir: (processoId: string, condicionanteId: string) => void;
  // notificações
  markNotificacaoLida: (id: string) => void;
  markAllLidas: () => void;
  addNotificacao: (n: NotificacaoInterna) => void;
}

const DataContext = createContext<DataContextType | null>(null);

let _autoId = 200;
let _notifId = 200;
let _condId = 200;
let _procId = 200;
let _empresaId = 200;

export function DataProvider({ children }: { children: ReactNode }) {
  const [empresas, setEmpresas] = useState<Empresa[]>(mockEmpresas);
  const [processos, setProcessos] = useState<Processo[]>(mockProcessos);
  const [autos, setAutos] = useState<AutoInfracao[]>(mockAutos);
  const [notificacoes, setNotificacoes] = useState<NotificacaoInterna[]>(mockNotificacoes);

  const getProcessoById = (id: string) => processos.find(p => p.id === id);
  const getProcessosByEmpresa_ = (empresaId: string) => processos.filter(p => p.empresaId === empresaId);
  const getEmpresaById = (id: string) => empresas.find(e => e.id === id);
  const buscarEmpresaPorCnpj_ = (cnpj: string) => {
    const clean = cnpj.replace(/\D/g, '');
    return empresas.find(e => e.cnpj.replace(/\D/g, '') === clean);
  };
  const getAutosByEmpresa_ = (empresaId: string) => autos.filter(a => a.empresaId === empresaId);
  const calcularDebitoTotal_ = (empresaId: string) =>
    getAutosByEmpresa_(empresaId).filter(a => a.status !== 'encerrado').reduce((s, a) => s + a.valorMulta, 0);

  const addAuto = (payload: NovoAutoPayload) => {
    const hoje = new Date().toISOString().split('T')[0];
    const numero = `AI-2026-${String(_autoId++).padStart(6, '0')}`;
    const novo: AutoInfracao = {
      id: `a-new-${_autoId}`,
      numero,
      tipoInfracao: payload.tipoInfracao,
      gravidade: payload.gravidade,
      descricao: payload.descricao,
      valorMulta: payload.valorMulta,
      temDefesa: false,
      temRecurso: false,
      status: 'aberto' as StatusAuto,
      empresaId: payload.empresaId,
      processoId: payload.processoId,
      criadoEm: hoje,
      responsavel: payload.responsavel,
    };
    setAutos(prev => [novo, ...prev]);

    // vincula ao processo
    if (payload.processoId) {
      setProcessos(prev => prev.map(p =>
        p.id === payload.processoId ? { ...p, autos: [novo, ...p.autos] } : p
      ));
    }

    // notificação
    const empresa = empresas.find(e => e.id === payload.empresaId);
    addNotificacao_({
      id: `n-auto-${_notifId++}`,
      tipo: 'auto_lavrado',
      urgente: false,
      lida: false,
      titulo: `Auto lavrado — ${numero}`,
      mensagem: `${empresa?.razaoSocial}: ${payload.tipoInfracao}. Multa: R$ ${payload.valorMulta.toLocaleString('pt-BR')}.`,
      dataGeracao: hoje,
      processoId: payload.processoId,
    });
  };

  const addProcesso = (payload: NovoProcessoPayload): string => {
    const hoje = new Date().toISOString().split('T')[0];
    const ano = hoje.slice(0, 4);

    // cria empresa nova se necessário
    let empresaId = payload.empresaId;
    if (!empresaId && payload.novaEmpresa) {
      const novaEmp: Empresa = {
        id: `e-new-${_empresaId++}`,
        razaoSocial: payload.novaEmpresa.razaoSocial,
        cnpj: payload.novaEmpresa.cnpj,
        endereco: payload.novaEmpresa.endereco,
        email: payload.novaEmpresa.email,
        telefone: payload.novaEmpresa.telefone,
      };
      setEmpresas(prev => [...prev, novaEmp]);
      empresaId = novaEmp.id;
    }

    const id = `p-new-${_procId}`;
    const numero = `SEMMA-${ano}-${String(_procId++).padStart(4, '0')}`;

    const novo: Processo = {
      id,
      numeroProtocolo: numero,
      tipo: payload.tipo,
      statusAtual: 'protocolo',
      empresaId,
      responsavelId: payload.responsavelId,
      condicionantes: [],
      vistorias: [],
      licencas: [],
      autos: [],
      origem: payload.origem,
      criadoEm: hoje,
      atualizadoEm: hoje,
      historico: [
        {
          status: 'protocolo',
          data: hoje,
          usuario: payload.origem === 'Empresa Digital' ? 'Empresa Digital' : 'Protocolo',
          observacao: payload.observacao || `Processo recebido via ${payload.origem}. Protocolo ${numero} gerado.`,
        },
      ],
    };

    setProcessos(prev => [novo, ...prev]);

    addNotificacao_({
      id: `n-novo-${_notifId++}`,
      tipo: 'geral',
      urgente: false,
      lida: false,
      titulo: `Novo processo — ${numero}`,
      mensagem: `${payload.tipo} recebido via ${payload.origem}. Aguardando análise técnica.`,
      dataGeracao: hoje,
      processoId: id,
      numeroProtocolo: numero,
    });

    return id;
  };

  const avancarFase = (
    processoId: string,
    novoStatus: import('../types').StatusProcesso,
    observacao: string,
    usuario: string,
  ) => {
    const hoje = new Date().toISOString().split('T')[0];
    setProcessos(prev => prev.map(p => {
      if (p.id !== processoId) return p;
      return {
        ...p,
        statusAtual: novoStatus,
        atualizadoEm: hoje,
        historico: [
          ...p.historico,
          { status: novoStatus, data: hoje, usuario, observacao },
        ],
      };
    }));
  };

  const updateProcesso = (processoId: string, patch: { responsavelId?: string; observacao?: string }) => {
    const hoje = new Date().toISOString().split('T')[0];
    setProcessos(prev => prev.map(p => {
      if (p.id !== processoId) return p;
      const updated = { ...p, atualizadoEm: hoje };
      if (patch.responsavelId) updated.responsavelId = patch.responsavelId;
      if (patch.observacao) {
        updated.historico = [
          ...p.historico,
          { status: p.statusAtual, data: hoje, usuario: 'Sistema', observacao: patch.observacao },
        ];
      }
      return updated;
    }));
  };

  const deleteProcesso = (processoId: string) => {
    setProcessos(prev => prev.filter(p => p.id !== processoId));
  };

  const addCondicionante = (processoId: string, payload: CondicionantePayload) => {
    const nova: Condicionante = {
      id: `c-new-${_condId++}`,
      processoId,
      descricao: payload.descricao,
      prazo: payload.prazo,
      tipo: payload.tipo,
      responsavel: payload.responsavel,
      status: 'pendente',
      diasRestantes: diasAte(payload.prazo),
    };
    setProcessos(prev => prev.map(p =>
      p.id === processoId ? { ...p, condicionantes: [...p.condicionantes, nova] } : p
    ));
  };

  const updateCondicionante = (processoId: string, condId: string, payload: CondicionantePayload) => {
    setProcessos(prev => prev.map(p => {
      if (p.id !== processoId) return p;
      return {
        ...p,
        condicionantes: p.condicionantes.map(c =>
          c.id === condId
            ? { ...c, ...payload, diasRestantes: diasAte(payload.prazo) }
            : c
        ),
      };
    }));
  };

  const deleteCondicionante = (processoId: string, condId: string) => {
    setProcessos(prev => prev.map(p =>
      p.id === processoId
        ? { ...p, condicionantes: p.condicionantes.filter(c => c.id !== condId) }
        : p
    ));
  };

  const marcarPendente = (processoId: string, condId: string) => {
    setProcessos(prev => prev.map(p => {
      if (p.id !== processoId) return p;
      return {
        ...p,
        condicionantes: p.condicionantes.map(c =>
          c.id === condId ? { ...c, status: 'pendente' as const } : c
        ),
      };
    }));
  };

  const marcarCumprida = (processoId: string, condId: string) => {
    setProcessos(prev => prev.map(p => {
      if (p.id !== processoId) return p;
      return {
        ...p,
        condicionantes: p.condicionantes.map(c =>
          c.id === condId ? { ...c, status: 'cumprida' as const } : c
        ),
      };
    }));
  };

  /** Marca condicionante como descumprida e escala o processo para fiscalização */
  const descumprir = (processoId: string, condicionanteId: string) => {
    const hoje = new Date().toISOString().split('T')[0];

    setProcessos(prev => prev.map(p => {
      if (p.id !== processoId) return p;

      const updatedConds: Condicionante[] = p.condicionantes.map(c =>
        c.id === condicionanteId ? { ...c, status: 'descumprida' as const } : c
      );

      const cond = p.condicionantes.find(c => c.id === condicionanteId);
      const empresa = empresas.find(e => e.id === p.empresaId);

      // notificação de escalada
      addNotificacao_({
        id: `n-esc-${_notifId++}`,
        tipo: 'escalada_fiscalizacao',
        urgente: true,
        lida: false,
        titulo: `Escalada para Fiscalização — ${p.numeroProtocolo}`,
        mensagem: `${empresa?.razaoSocial}: "${cond?.descricao}" marcada como descumprida. Processo escalado automaticamente.`,
        dataGeracao: hoje,
        processoId,
        condicionanteId,
        numeroProtocolo: p.numeroProtocolo,
      });

      return {
        ...p,
        statusAtual: 'fiscalizacao' as const,
        condicionantes: updatedConds,
        atualizadoEm: hoje,
        historico: [
          ...p.historico,
          {
            status: 'fiscalizacao' as const,
            data: hoje,
            usuario: 'Sistema',
            observacao: `Escalada automática: "${cond?.descricao}" descumprida. Fiscal notificado.`,
          },
        ],
      };
    }));
  };

  const addNotificacao_ = (n: NotificacaoInterna) =>
    setNotificacoes(prev => [n, ...prev]);

  const markNotificacaoLida = (id: string) =>
    setNotificacoes(prev => prev.map(n => n.id === id ? { ...n, lida: true } : n));

  const markAllLidas = () =>
    setNotificacoes(prev => prev.map(n => ({ ...n, lida: true })));

  return (
    <DataContext.Provider value={{
      empresas, processos, autos, notificacoes,
      getProcessoById,
      getProcessosByEmpresa: getProcessosByEmpresa_,
      getEmpresaById,
      buscarEmpresaPorCnpj: buscarEmpresaPorCnpj_,
      getAutosByEmpresa: getAutosByEmpresa_,
      calcularDebitoTotal: calcularDebitoTotal_,
      addAuto,
      addProcesso,
      avancarFase,
      updateProcesso,
      deleteProcesso,
      addCondicionante,
      updateCondicionante,
      deleteCondicionante,
      marcarCumprida,
      marcarPendente,
      descumprir,
      markNotificacaoLida,
      markAllLidas,
      addNotificacao: addNotificacao_,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextType {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
