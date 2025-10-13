
import { useState, useEffect } from 'react';
import { Turma, Aluno, Mensalidade, ProdutoVendido, Professor, DashboardStats, Lancamento } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

const getCurrentMonth = () => new Date().getMonth() + 1;
const getCurrentYear = () => new Date().getFullYear();

export function useAppData() {
  const { user } = useAuth();
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [mensalidades, setMensalidades] = useState<Mensalidade[]>([]);
  const [produtosVendidos, setProdutosVendidos] = useState<ProdutoVendido[]>([]);
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados do Supabase
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        setLoading(true);
        
        // Carregar todos os dados em paralelo
        const [
          { data: professoresData },
          { data: turmasData },
          { data: alunosData },
          { data: mensalidadesData },
          { data: produtosData },
          { data: lancamentosData }
        ] = await Promise.all([
          supabase.from('professores').select('*'),
          supabase.from('turmas').select('*'),
          supabase.from('alunos').select('*'),
          supabase.from('mensalidades').select('*'),
          supabase.from('produtos_vendidos').select('*'),
          supabase.from('lancamentos_professores').select('*')
        ]);

        // Mapear dados para o formato esperado
        if (professoresData) {
          const professoresMapped = professoresData.map(p => ({
            id: p.id,
            nome: p.nome,
            email: p.email,
            telefone: p.telefone,
            especialidade: p.especialidade,
            percentual: Number(p.percentual),
            turmas: p.turmas || [],
            dataContratacao: p.data_contratacao,
            status: p.status as "Ativo" | "Inativo",
            id_ct: p.id_ct
          }));
          setProfessores(professoresMapped);
        }

        if (turmasData) {
          const turmasMapped = turmasData.map(t => ({
            id: t.id,
            nome: t.nome,
            professorId: t.professor_id,
            professorNome: t.professor_nome,
            professoresIds: t.professores_ids || (t.professor_id ? [t.professor_id] : []),
            professoresNomes: t.professores_nomes || (t.professor_nome ? [t.professor_nome] : []),
            dias: t.dias,
            horario: t.horario,
            nivel: t.nivel as "Iniciante" | "Intermediário" | "Avançado",
            capacidadeMaxima: t.capacidade_maxima,
            id_ct: t.id_ct
          }));
          setTurmas(turmasMapped);
        }

        if (alunosData) {
          const alunosMapped = alunosData.map(a => ({
            id: a.id,
            nome: a.nome,
            dataNascimento: a.data_nascimento,
            dataMatricula: a.data_matricula,
            professorId: a.professor_id,
            professorNome: a.professor_nome,
            professoresNomes: a.professores_nomes || (a.professor_nome ? [a.professor_nome] : []),
            turmaId: a.turma_id,
            turmaNome: a.turma_nome,
            valorMensalidade: Number(a.valor_mensalidade),
            email: a.email,
            telefone: a.telefone,
            status: a.status as "Ativo" | "Inativo",
            graduacao: a.graduacao,
            dataCadastro: a.data_cadastro,
            dataInativacao: a.data_inativacao,
            dataRetornoAtivo: a.data_retorno_ativo,
            id_ct: a.id_ct
          }));
          setAlunos(alunosMapped);
        }

        if (mensalidadesData) {
          const mensalidadesMapped = mensalidadesData.map(m => ({
            id: m.id,
            alunoId: m.aluno_id,
            alunoNome: m.aluno_nome,
            mes: m.mes,
            ano: m.ano,
            valor: Number(m.valor),
            valorFinal: Number(m.valor_final),
            statusPagamento: m.status_pagamento as "Pago" | "Pendente" | "Atrasado",
            dataPagamento: m.data_pagamento,
            dataVencimento: m.data_vencimento,
            formaPagamento: m.forma_pagamento,
            desconto: m.desconto ? Number(m.desconto) : undefined,
            id_ct: m.id_ct
          }));
          setMensalidades(mensalidadesMapped);
        }

        if (produtosData) {
          const produtosMapped = produtosData.map(p => ({
            id: p.id,
            produto: p.produto,
            valor: Number(p.valor),
            dataVenda: p.data_venda,
            quantidade: p.quantidade,
            id_ct: p.id_ct
          }));
          setProdutosVendidos(produtosMapped);
        }

        if (lancamentosData) {
          const lancamentosMapped = lancamentosData.map((l: any) => ({
            id: l.id,
            professorId: l.professor_id,
            tipo: l.tipo as "receita" | "desconto",
            descricao: l.descricao,
            valor: Number(l.valor),
            data: l.data,
            id_ct: l.id_ct
          }));
          setLancamentos(lancamentosMapped);
        }

      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  // Remover geração automática de mensalidades - será feito via Supabase

  // Atualizar turmas dos professores quando turmas mudam
  useEffect(() => {
    setProfessores(prev => prev.map(professor => ({
      ...professor,
      turmas: turmas
        .filter(turma => 
          turma.professorId === professor.id || 
          (turma.professoresIds && turma.professoresIds.includes(professor.id))
        )
        .map(turma => turma.id)
    })));
  }, [turmas]);

  const getFaturamentoMensal = () => {
    const currentYear = new Date().getFullYear();
    const meses = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];
    
    return meses.map((mes, index) => {
      const mesNumero = index + 1;
      
      const mensalidadesMes = mensalidades
        .filter(m => m.mes === mesNumero && m.ano === currentYear && m.statusPagamento === 'Pago')
        .reduce((acc, m) => acc + m.valorFinal, 0);
      
      const vendasMes = produtosVendidos
        .filter(p => {
          const dataVenda = new Date(p.dataVenda);
          return dataVenda.getMonth() + 1 === mesNumero && dataVenda.getFullYear() === currentYear;
        })
        .reduce((acc, p) => acc + (p.valor * p.quantidade), 0);
      
      return {
        mes,
        mensalidades: mensalidadesMes,
        vendas: vendasMes
      };
    });
  };

  const getDashboardStats = (filtroMes?: number, filtroAno?: number): DashboardStats => {
    const currentMonth = filtroMes || getCurrentMonth();
    const currentYear = filtroAno || getCurrentYear();
    
    // Mês anterior para comparação
    const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const previousYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    
    // Filtrar dados do mês atual
    const mensalidadesMes = mensalidades.filter(m => m.mes === currentMonth && m.ano === currentYear);
    const mensalidadesPagas = mensalidadesMes.filter(m => m.statusPagamento === 'Pago');
    const mensalidadesVencidas = mensalidades.filter(m => m.statusPagamento === 'Atrasado');
    
    const vendasMes = produtosVendidos.filter(v => {
      const dataVenda = new Date(v.dataVenda);
      return dataVenda.getMonth() + 1 === currentMonth && dataVenda.getFullYear() === currentYear;
    });
    
    // Filtrar dados do mês anterior para comparação
    const mensalidadesMesAnterior = mensalidades.filter(m => m.mes === previousMonth && m.ano === previousYear);
    const mensalidadesPagasAnterior = mensalidadesMesAnterior.filter(m => m.statusPagamento === 'Pago');
    
    const vendasMesAnterior = produtosVendidos.filter(v => {
      const dataVenda = new Date(v.dataVenda);
      return dataVenda.getMonth() + 1 === previousMonth && dataVenda.getFullYear() === previousYear;
    });
    
    // Calcular totais atuais
    const totalAlunosAtivos = alunos.filter(a => a.status === 'Ativo').length;
    const totalArrecadadoAtual = mensalidadesPagas.reduce((sum, m) => sum + m.valorFinal, 0);
    const totalVencidasAtual = mensalidadesVencidas.reduce((sum, m) => sum + m.valorFinal, 0);
    const totalVendasAtual = vendasMes.reduce((sum, v) => sum + (v.valor * v.quantidade), 0);
    
    // Calcular totais do mês anterior
    const totalArrecadadoAnterior = mensalidadesPagasAnterior.reduce((sum, m) => sum + m.valorFinal, 0);
    const totalVendasAnterior = vendasMesAnterior.reduce((sum, v) => sum + (v.valor * v.quantidade), 0);
    
    // Calcular comissões atuais
    let totalComissoes = 0;
    mensalidadesPagas.forEach(mensalidade => {
      const aluno = alunos.find(a => a.id === mensalidade.alunoId);
      if (aluno) {
        const professor = professores.find(p => p.id === aluno.professorId);
        if (professor) {
          totalComissoes += mensalidade.valorFinal * (professor.percentual / 100);
        }
      }
    });
    
    // Calcular porcentagens de variação
    const calcularVariacao = (atual: number, anterior: number): { value: number; up: boolean } => {
      if (anterior === 0) return { value: atual > 0 ? 100 : 0, up: atual > 0 };
      const variacao = ((atual - anterior) / anterior) * 100;
      return { value: Math.abs(variacao), up: variacao >= 0 };
    };
    
    return {
      totalAlunos: totalAlunosAtivos,
      totalAlunosTrend: calcularVariacao(totalAlunosAtivos, totalAlunosAtivos), // Seria necessário histórico de alunos
      totalArrecadado: totalArrecadadoAtual,
      totalArrecadadoTrend: calcularVariacao(totalArrecadadoAtual, totalArrecadadoAnterior),
      totalVencidas: totalVencidasAtual,
      totalVendasTrend: calcularVariacao(totalVendasAtual, totalVendasAnterior),
      totalVendas: totalVendasAtual,
      totalComissoes,
      chartData: {
        recebidas: totalArrecadadoAtual,
        pendentes: mensalidadesMes.filter(m => m.statusPagamento === 'Pendente').reduce((sum, m) => sum + m.valorFinal, 0),
        atrasadas: totalVencidasAtual
      },
      alunosPorProfessor: professores.map(professor => ({
        name: professor.nome,
        value: alunos.filter(a => a.professorId === professor.id && a.status === 'Ativo').length
      })).filter(item => item.value > 0)
    };
  };

  const addTurma = async (turma: Omit<Turma, 'id' | 'id_ct'>) => {
    if (!user) return;
    
    try {
      const professor = professores.find(p => p.id === turma.professorId);
      
      const { data, error } = await supabase
        .from('turmas')
        .insert({
          nome: turma.nome,
          professor_id: turma.professorId,
          professor_nome: professor?.nome,
          professores_ids: turma.professoresIds || [turma.professorId],
          professores_nomes: turma.professoresNomes || [professor?.nome],
          dias: turma.dias,
          horario: turma.horario,
          nivel: turma.nivel as "Iniciante" | "Intermediário" | "Avançado",
          capacidade_maxima: turma.capacidadeMaxima,
          id_ct: 'ct1'
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newTurma: Turma = {
          id: data.id,
          nome: data.nome,
          professorId: data.professor_id,
          professorNome: data.professor_nome,
          professoresIds: data.professores_ids || [data.professor_id],
          professoresNomes: data.professores_nomes || [data.professor_nome],
          dias: data.dias,
          horario: data.horario,
          nivel: data.nivel as "Iniciante" | "Intermediário" | "Avançado",
          capacidadeMaxima: data.capacidade_maxima,
          id_ct: data.id_ct
        };
        setTurmas(prev => [...prev, newTurma]);
      }
    } catch (error) {
      console.error('Erro ao adicionar turma:', error);
    }
  };

  // Função auxiliar para criar mensalidades recorrentes
  const criarMensalidadesRecorrentes = async (
    alunoId: string, 
    alunoNome: string, 
    valorMensalidade: number, 
    dataInicio: string,
    mesesAFrente: number = 12,
    criarPrimeiraPaga: boolean = true
  ) => {
    try {
      const dataMatricula = new Date(dataInicio);
      const mensalidadesParaInserir = [];
      
      // Primeira mensalidade - mês da matrícula, já paga
      if (criarPrimeiraPaga) {
        mensalidadesParaInserir.push({
          aluno_id: alunoId,
          aluno_nome: alunoNome,
          mes: dataMatricula.getMonth() + 1,
          ano: dataMatricula.getFullYear(),
          valor: valorMensalidade,
          valor_final: valorMensalidade,
          status_pagamento: 'Pago',
          data_pagamento: dataInicio,
          data_vencimento: dataInicio,
          forma_pagamento: 'Matrícula',
          id_ct: 'ct1'
        });
      }
      
      // Mensalidades futuras (a partir do mês seguinte)
      const dataInicialVencimento = new Date(dataMatricula);
      dataInicialVencimento.setMonth(dataInicialVencimento.getMonth() + 1);
      
      for (let i = 0; i < mesesAFrente; i++) {
        const dataVencimento = new Date(dataInicialVencimento);
        dataVencimento.setMonth(dataVencimento.getMonth() + i);
        
        mensalidadesParaInserir.push({
          aluno_id: alunoId,
          aluno_nome: alunoNome,
          mes: dataVencimento.getMonth() + 1,
          ano: dataVencimento.getFullYear(),
          valor: valorMensalidade,
          valor_final: valorMensalidade,
          status_pagamento: 'Pendente',
          data_vencimento: dataVencimento.toISOString().split('T')[0],
          id_ct: 'ct1'
        });
      }
      
      const { data: mensalidadesData, error } = await supabase
        .from('mensalidades')
        .insert(mensalidadesParaInserir)
        .select();
      
      if (error) throw error;
      
      if (mensalidadesData) {
        const novasMensalidades: Mensalidade[] = mensalidadesData.map(m => ({
          id: m.id,
          alunoId: m.aluno_id,
          alunoNome: m.aluno_nome,
          mes: m.mes,
          ano: m.ano,
          valor: Number(m.valor),
          valorFinal: Number(m.valor_final),
          statusPagamento: m.status_pagamento as "Pago" | "Pendente" | "Atrasado",
          dataPagamento: m.data_pagamento,
          dataVencimento: m.data_vencimento,
          formaPagamento: m.forma_pagamento,
          desconto: m.desconto ? Number(m.desconto) : undefined,
          id_ct: m.id_ct
        }));
        
        setMensalidades(prev => [...prev, ...novasMensalidades]);
      }
    } catch (error) {
      console.error('Erro ao criar mensalidades recorrentes:', error);
    }
  };

  // Função auxiliar para deletar mensalidades futuras
  const deletarMensalidadesFuturas = async (alunoId: string, dataReferencia: string) => {
    try {
      const { error } = await supabase
        .from('mensalidades')
        .delete()
        .eq('aluno_id', alunoId)
        .eq('status_pagamento', 'Pendente')
        .gte('data_vencimento', dataReferencia);
      
      if (error) throw error;
      
      setMensalidades(prev => 
        prev.filter(m => 
          !(m.alunoId === alunoId && 
            m.statusPagamento === 'Pendente' && 
            m.dataVencimento >= dataReferencia)
        )
      );
    } catch (error) {
      console.error('Erro ao deletar mensalidades futuras:', error);
    }
  };

  const addAluno = async (aluno: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>) => {
    if (!user) return;
    
    try {
      const professor = professores.find(p => p.id === aluno.professorId);
      const turma = turmas.find(t => t.id === aluno.turmaId);

      const { data, error } = await supabase
        .from('alunos')
        .insert({
          nome: aluno.nome,
          data_nascimento: aluno.dataNascimento,
          data_matricula: aluno.dataMatricula,
          professor_id: aluno.professorId,
          professor_nome: professor?.nome,
          professores_nomes: turma?.professoresNomes || [professor?.nome],
          turma_id: aluno.turmaId,
          turma_nome: turma?.nome,
          valor_mensalidade: aluno.valorMensalidade,
          email: aluno.email,
          telefone: aluno.telefone,
          status: aluno.status as "Ativo" | "Inativo",
          graduacao: aluno.graduacao,
          data_inativacao: aluno.dataInativacao,
          data_retorno_ativo: aluno.dataRetornoAtivo,
          id_ct: 'ct1'
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newAluno: Aluno = {
          id: data.id,
          nome: data.nome,
          dataNascimento: data.data_nascimento,
          dataMatricula: data.data_matricula,
          professorId: data.professor_id,
          professorNome: data.professor_nome,
          professoresNomes: data.professores_nomes || [data.professor_nome],
          turmaId: data.turma_id,
          turmaNome: data.turma_nome,
          valorMensalidade: Number(data.valor_mensalidade),
          email: data.email,
          telefone: data.telefone,
          status: data.status as "Ativo" | "Inativo",
          graduacao: data.graduacao,
          dataCadastro: data.data_cadastro,
          dataInativacao: data.data_inativacao,
          dataRetornoAtivo: data.data_retorno_ativo,
          id_ct: data.id_ct
        };
        setAlunos(prev => [...prev, newAluno]);

        // Gerar mensalidades recorrentes automaticamente se o aluno estiver ativo
        if (aluno.status === 'Ativo') {
          await criarMensalidadesRecorrentes(
            data.id, 
            data.nome, 
            aluno.valorMensalidade, 
            aluno.dataMatricula,
            12, // Criar 12 meses de mensalidades
            true // Criar primeira mensalidade como paga
          );
        }
      }
    } catch (error) {
      console.error('Erro ao adicionar aluno:', error);
    }
  };

  const addProfessor = async (professor: Omit<Professor, 'id' | 'id_ct' | 'turmas'>) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('professores')
        .insert({
          nome: professor.nome,
          email: professor.email,
          telefone: professor.telefone,
          especialidade: professor.especialidade,
          percentual: professor.percentual,
          data_contratacao: professor.dataContratacao,
          status: professor.status as "Ativo" | "Inativo",
          turmas: [],
          id_ct: 'ct1'
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newProfessor: Professor = {
          id: data.id,
          nome: data.nome,
          email: data.email,
          telefone: data.telefone,
          especialidade: data.especialidade,
          percentual: Number(data.percentual),
          turmas: data.turmas || [],
          dataContratacao: data.data_contratacao,
          status: data.status as "Ativo" | "Inativo",
          id_ct: data.id_ct
        };
        setProfessores(prev => [...prev, newProfessor]);
      }
    } catch (error) {
      console.error('Erro ao adicionar professor:', error);
    }
  };

  const updateTurma = async (turmaId: string, updates: Partial<Turma>) => {
    if (!user) return;
    
    try {
      const dbUpdates: any = {};
      if (updates.nome) dbUpdates.nome = updates.nome;
      if (updates.professorId) dbUpdates.professor_id = updates.professorId;
      if (updates.professorNome) dbUpdates.professor_nome = updates.professorNome;
      if (updates.professoresIds) dbUpdates.professores_ids = updates.professoresIds;
      if (updates.professoresNomes) dbUpdates.professores_nomes = updates.professoresNomes;
      if (updates.dias) dbUpdates.dias = updates.dias;
      if (updates.horario) dbUpdates.horario = updates.horario;
      if (updates.nivel) dbUpdates.nivel = updates.nivel;
      if (updates.capacidadeMaxima) dbUpdates.capacidade_maxima = updates.capacidadeMaxima;

      const { error } = await supabase
        .from('turmas')
        .update(dbUpdates)
        .eq('id', turmaId);

      if (error) throw error;

      setTurmas(prev => prev.map(t => 
        t.id === turmaId ? { ...t, ...updates } : t
      ));
    } catch (error) {
      console.error('Erro ao atualizar turma:', error);
    }
  };

  const deleteTurma = async (turmaId: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('turmas')
        .delete()
        .eq('id', turmaId);

      if (error) throw error;

      setTurmas(prev => prev.filter(t => t.id !== turmaId));
    } catch (error) {
      console.error('Erro ao deletar turma:', error);
    }
  };

  const updateAluno = async (alunoId: string, updates: Partial<Aluno>) => {
    if (!user) return;
    
    try {
      // Buscar o aluno atual antes da atualização
      const alunoAtual = alunos.find(a => a.id === alunoId);
      if (!alunoAtual) return;
      
      // Atualizar valores de mensalidades futuras se mudou o valor
      if (updates.valorMensalidade && updates.valorMensalidade !== alunoAtual.valorMensalidade) {
        const hoje = new Date();
        const mesAtual = hoje.getMonth() + 1;
        const anoAtual = hoje.getFullYear();
        
        await supabase
          .from('mensalidades')
          .update({ 
            valor: updates.valorMensalidade,
            valor_final: updates.valorMensalidade 
          })
          .eq('aluno_id', alunoId)
          .eq('status_pagamento', 'Pendente')
          .or(`ano.gt.${anoAtual},and(ano.eq.${anoAtual},mes.gt.${mesAtual})`);
      }

      const dbUpdates: any = {};
      if (updates.nome) dbUpdates.nome = updates.nome;
      if (updates.dataNascimento) dbUpdates.data_nascimento = updates.dataNascimento;
      if (updates.dataMatricula) dbUpdates.data_matricula = updates.dataMatricula;
      if (updates.professorId) dbUpdates.professor_id = updates.professorId;
      if (updates.professorNome) dbUpdates.professor_nome = updates.professorNome;
      if (updates.professoresNomes) dbUpdates.professores_nomes = updates.professoresNomes;
      if (updates.turmaId) dbUpdates.turma_id = updates.turmaId;
      if (updates.turmaNome) dbUpdates.turma_nome = updates.turmaNome;
      if (updates.valorMensalidade) dbUpdates.valor_mensalidade = updates.valorMensalidade;
      if (updates.email) dbUpdates.email = updates.email;
      if (updates.telefone) dbUpdates.telefone = updates.telefone;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.graduacao) dbUpdates.graduacao = updates.graduacao;
      if (updates.dataInativacao) dbUpdates.data_inativacao = updates.dataInativacao;
      if (updates.dataRetornoAtivo) dbUpdates.data_retorno_ativo = updates.dataRetornoAtivo;

      const { error } = await supabase
        .from('alunos')
        .update(dbUpdates)
        .eq('id', alunoId);

      if (error) throw error;

      setAlunos(prev => prev.map(a => 
        a.id === alunoId ? { ...a, ...updates } : a
      ));

      // Verificar mudanças de status
      if (updates.status && alunoAtual.status !== updates.status) {
        if (updates.status === 'Inativo') {
          // Deletar mensalidades futuras a partir da data de inativação
          const dataInativacao = updates.dataInativacao || new Date().toISOString().split('T')[0];
          await deletarMensalidadesFuturas(alunoId, dataInativacao);
        } else if (updates.status === 'Ativo') {
          // Recriar mensalidades recorrentes a partir da data de retorno
          const alunoAtualizado = { ...alunoAtual, ...updates };
          const dataRetorno = updates.dataRetornoAtivo || new Date().toISOString().split('T')[0];
          await criarMensalidadesRecorrentes(
            alunoId,
            alunoAtualizado.nome,
            alunoAtualizado.valorMensalidade,
            dataRetorno,
            12
          );
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar aluno:', error);
    }
  };

  const deleteAluno = async (alunoId: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('alunos')
        .delete()
        .eq('id', alunoId);

      if (error) throw error;

      setAlunos(prev => prev.filter(a => a.id !== alunoId));
    } catch (error) {
      console.error('Erro ao deletar aluno:', error);
    }
  };

  const updateProfessor = async (professorId: string, updates: Partial<Professor>) => {
    if (!user) return;
    
    try {
      const dbUpdates: any = {};
      if (updates.nome) dbUpdates.nome = updates.nome;
      if (updates.email) dbUpdates.email = updates.email;
      if (updates.telefone) dbUpdates.telefone = updates.telefone;
      if (updates.especialidade) dbUpdates.especialidade = updates.especialidade;
      if (updates.percentual !== undefined) dbUpdates.percentual = updates.percentual;
      if (updates.dataContratacao) dbUpdates.data_contratacao = updates.dataContratacao;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.turmas) dbUpdates.turmas = updates.turmas;

      const { error } = await supabase
        .from('professores')
        .update(dbUpdates)
        .eq('id', professorId);

      if (error) throw error;

      setProfessores(prev => prev.map(p => 
        p.id === professorId ? { ...p, ...updates } : p
      ));
    } catch (error) {
      console.error('Erro ao atualizar professor:', error);
    }
  };

  const deleteProfessor = async (professorId: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('professores')
        .delete()
        .eq('id', professorId);

      if (error) throw error;

      setProfessores(prev => prev.filter(p => p.id !== professorId));
    } catch (error) {
      console.error('Erro ao deletar professor:', error);
    }
  };

  const updateMensalidade = async (mensalidadeId: string, updates: Partial<Mensalidade>) => {
    if (!user) return;
    
    try {
      const dbUpdates: any = {};
      if (updates.statusPagamento) dbUpdates.status_pagamento = updates.statusPagamento;
      if (updates.dataPagamento) dbUpdates.data_pagamento = updates.dataPagamento;
      if (updates.formaPagamento) dbUpdates.forma_pagamento = updates.formaPagamento;
      if (updates.valorFinal) dbUpdates.valor_final = updates.valorFinal;
      if (updates.desconto !== undefined) dbUpdates.desconto = updates.desconto;

      const { error } = await supabase
        .from('mensalidades')
        .update(dbUpdates)
        .eq('id', mensalidadeId);

      if (error) throw error;

      setMensalidades(prev => prev.map(m => 
        m.id === mensalidadeId ? { ...m, ...updates } : m
      ));
    } catch (error) {
      console.error('Erro ao atualizar mensalidade:', error);
    }
  };

  const deleteMensalidade = async (mensalidadeId: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('mensalidades')
        .delete()
        .eq('id', mensalidadeId);

      if (error) throw error;

      setMensalidades(prev => prev.filter(m => m.id !== mensalidadeId));
    } catch (error) {
      console.error('Erro ao deletar mensalidade:', error);
    }
  };

  const registrarPagamento = async (mensalidadeId: string, formaPagamento: string) => {
    if (!user) return;
    
    try {
      const dataPagamento = new Date().toISOString().split('T')[0];
      
      // Atualizar mensalidade como paga
      const { error: updateError } = await supabase
        .from('mensalidades')
        .update({
          status_pagamento: 'Pago',
          data_pagamento: dataPagamento,
          forma_pagamento: formaPagamento
        })
        .eq('id', mensalidadeId);

      if (updateError) throw updateError;

      // Atualizar estado local
      setMensalidades(prev => {
        const mensalidadesPrev = prev.map(m => 
          m.id === mensalidadeId 
            ? { ...m, statusPagamento: 'Pago' as const, dataPagamento, formaPagamento }
            : m
        );
        
        return mensalidadesPrev;
      });

      // Encontrar a mensalidade paga para gerar próxima
      const mensalidadePaga = mensalidades.find(m => m.id === mensalidadeId);
      if (mensalidadePaga) {
        const aluno = alunos.find(a => a.id === mensalidadePaga.alunoId);
        
        // Se o aluno está ativo, gerar próxima mensalidade
        if (aluno && aluno.status === 'Ativo') {
          const ultimaDataVencimento = new Date(mensalidadePaga.dataVencimento);
          const proximaDataVencimento = new Date(ultimaDataVencimento);
          proximaDataVencimento.setDate(proximaDataVencimento.getDate() + 30);
          
          // Verificar se já existe uma mensalidade para essa data
          const jaExiste = mensalidades.some(m => 
            m.alunoId === aluno.id && 
            m.dataVencimento === proximaDataVencimento.toISOString().split('T')[0]
          );
          
          if (!jaExiste) {
            const { data: proximaMensalidadeData } = await supabase
              .from('mensalidades')
              .insert({
                aluno_id: aluno.id,
                aluno_nome: aluno.nome,
                mes: proximaDataVencimento.getMonth() + 1,
                ano: proximaDataVencimento.getFullYear(),
                valor: aluno.valorMensalidade,
                valor_final: aluno.valorMensalidade,
                status_pagamento: 'Pendente',
                data_vencimento: proximaDataVencimento.toISOString().split('T')[0],
                id_ct: 'ct1'
              })
              .select()
              .single();

            if (proximaMensalidadeData) {
              const proximaMensalidade: Mensalidade = {
                id: proximaMensalidadeData.id,
                alunoId: proximaMensalidadeData.aluno_id,
                alunoNome: proximaMensalidadeData.aluno_nome,
                mes: proximaMensalidadeData.mes,
                ano: proximaMensalidadeData.ano,
                valor: Number(proximaMensalidadeData.valor),
                valorFinal: Number(proximaMensalidadeData.valor_final),
                statusPagamento: proximaMensalidadeData.status_pagamento as "Pago" | "Pendente" | "Atrasado",
                dataPagamento: proximaMensalidadeData.data_pagamento,
                dataVencimento: proximaMensalidadeData.data_vencimento,
                formaPagamento: proximaMensalidadeData.forma_pagamento,
                desconto: proximaMensalidadeData.desconto ? Number(proximaMensalidadeData.desconto) : undefined,
                id_ct: proximaMensalidadeData.id_ct
              };
              
              setMensalidades(prev => [...prev, proximaMensalidade]);
            }
          }
        }
      }
    } catch (error) {
      console.error('Erro ao registrar pagamento:', error);
    }
  };

  const getAlunosMatriculadosPorTurma = (turmaId: string) => {
    return alunos.filter(aluno => aluno.turmaId === turmaId && aluno.status === 'Ativo').length;
  };

  const addLancamento = async (lancamentoData: Omit<Lancamento, 'id' | 'id_ct'>) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("lancamentos_professores")
        .insert([{
          professor_id: lancamentoData.professorId,
          tipo: lancamentoData.tipo,
          descricao: lancamentoData.descricao,
          valor: lancamentoData.valor,
          data: lancamentoData.data,
          id_ct: 'ct1',
        }])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newLancamento: Lancamento = {
          id: data.id,
          professorId: data.professor_id,
          tipo: data.tipo as "receita" | "desconto",
          descricao: data.descricao,
          valor: Number(data.valor),
          data: data.data,
          id_ct: data.id_ct,
        };

        setLancamentos(prev => [...prev, newLancamento]);
      }
    } catch (error) {
      console.error("Erro ao adicionar lançamento:", error);
    }
  };

  const deleteLancamento = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("lancamentos_professores")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setLancamentos(prev => prev.filter((lancamento) => lancamento.id !== id));
    } catch (error) {
      console.error("Erro ao excluir lançamento:", error);
    }
  };

  return {
    turmas,
    alunos,
    professores,
    mensalidades,
    produtosVendidos,
    lancamentos,
    loading,
    getDashboardStats,
    getFaturamentoMensal,
    addTurma,
    updateTurma,
    deleteTurma,
    addAluno,
    updateAluno,
    deleteAluno,
    addProfessor,
    updateProfessor,
    deleteProfessor,
    registrarPagamento,
    updateMensalidade,
    deleteMensalidade,
    addLancamento,
    deleteLancamento,
    getAlunosMatriculadosPorTurma,
    setTurmas,
    setAlunos,
    setProfessores
  };
}
