
import { useState, useEffect } from 'react';
import { Turma, Aluno, Mensalidade, ProdutoVendido, Professor, DashboardStats } from '@/types';

// Mock data - em produção isso viria de uma API/Supabase
const mockTurmas: Turma[] = [
  { 
    id: '1', 
    nome: 'Muay Thai Manhã', 
    professorId: '1', 
    professorNome: 'Carlos Silva', 
    dias: ['Segunda-feira', 'Quarta-feira', 'Sexta-feira'], 
    horario: '07:00', 
    nivel: 'Iniciante',
    capacidadeMaxima: 20,
    id_ct: 'ct1' 
  },
  { 
    id: '2', 
    nome: 'Jiu-Jitsu Noite', 
    professorId: '2', 
    professorNome: 'Ana Rodrigues', 
    dias: ['Terça-feira', 'Quinta-feira'], 
    horario: '19:30', 
    nivel: 'Avançado',
    capacidadeMaxima: 15,
    id_ct: 'ct1' 
  },
];

const mockAlunos: Aluno[] = [
  { id: '1', nome: 'Ana Silva', dataNascimento: '1990-05-15', dataMatricula: '2024-01-15', professorId: '1', professorNome: 'Carlos Silva', turmaId: '1', turmaNome: 'Muay Thai Manhã', valorMensalidade: 120, email: 'ana@email.com', telefone: '(11) 99999-1111', status: 'Ativo', dataCadastro: '2024-01-15', id_ct: 'ct1' },
  { id: '2', nome: 'Bruno Santos', dataNascimento: '1985-08-22', dataMatricula: '2024-02-10', professorId: '2', professorNome: 'Ana Rodrigues', turmaId: '2', turmaNome: 'Jiu-Jitsu Noite', valorMensalidade: 140, email: 'bruno@email.com', telefone: '(11) 99999-2222', status: 'Ativo', dataCadastro: '2024-02-10', id_ct: 'ct1' },
];

const mockProfessores: Professor[] = [
  { id: '1', nome: 'Carlos Silva', email: 'carlos@ctdavid.com', telefone: '(11) 99999-0001', especialidade: 'Muay Thai', percentual: 40, turmas: ['1'], dataContratacao: '2022-06-15', status: 'Ativo', id_ct: 'ct1' },
  { id: '2', nome: 'Ana Rodrigues', email: 'ana@ctdavid.com', telefone: '(11) 99999-0002', especialidade: 'Jiu-Jitsu', percentual: 45, turmas: ['2'], dataContratacao: '2021-11-10', status: 'Ativo', id_ct: 'ct1' },
];

const getCurrentMonth = () => new Date().getMonth() + 1;
const getCurrentYear = () => new Date().getFullYear();

export function useAppData() {
  const [turmas, setTurmas] = useState<Turma[]>(mockTurmas);
  const [alunos, setAlunos] = useState<Aluno[]>(mockAlunos);
  const [professores, setProfessores] = useState<Professor[]>(mockProfessores);
  const [mensalidades, setMensalidades] = useState<Mensalidade[]>([]);
  const [produtosVendidos] = useState<ProdutoVendido[]>([
    { id: '1', produto: 'Luva de Boxe', valor: 150, dataVenda: '2024-06-05', quantidade: 2, id_ct: 'ct1' },
    { id: '2', produto: 'Kimono', valor: 200, dataVenda: '2024-06-08', quantidade: 1, id_ct: 'ct1' },
  ]);

  // Gerar mensalidades automaticamente baseado na data de matrícula
  useEffect(() => {
    const generatedMensalidades: Mensalidade[] = alunos.flatMap(aluno => {
      if (aluno.status !== 'Ativo') return [];
      
      const mensalidadesAluno: Mensalidade[] = [];
      const dataMatricula = new Date(aluno.dataMatricula);
      const hoje = new Date();
      
      // Calcular quantas mensalidades devem existir desde a matrícula
      let dataVencimento = new Date(dataMatricula);
      dataVencimento.setDate(dataVencimento.getDate() + 30); // Primeira mensalidade vence 30 dias após matrícula
      
      let contador = 1;
      while (dataVencimento <= hoje) {
        const isPago = Math.random() > 0.3; // 70% chance de estar pago para mensalidades existentes
        const isAtrasado = !isPago && dataVencimento < hoje;
        
        mensalidadesAluno.push({
          id: `${aluno.id}-${contador}`,
          alunoId: aluno.id,
          alunoNome: aluno.nome,
          mes: dataVencimento.getMonth() + 1,
          ano: dataVencimento.getFullYear(),
          valor: aluno.valorMensalidade,
          valorFinal: aluno.valorMensalidade,
          statusPagamento: isPago ? 'Pago' : (isAtrasado ? 'Atrasado' : 'Pendente'),
          dataPagamento: isPago ? new Date(dataVencimento.getFullYear(), dataVencimento.getMonth(), Math.floor(Math.random() * 20) + 1).toISOString().split('T')[0] : undefined,
          dataVencimento: dataVencimento.toISOString().split('T')[0],
          formaPagamento: isPago ? ['PIX', 'Dinheiro', 'Cartão'][Math.floor(Math.random() * 3)] : undefined,
          id_ct: 'ct1'
        });
        
        // Próxima mensalidade vence 30 dias depois
        dataVencimento = new Date(dataVencimento);
        dataVencimento.setDate(dataVencimento.getDate() + 30);
        contador++;
      }
      
      // Sempre gerar a próxima mensalidade pendente (se ainda não existe)
      if (dataVencimento > hoje) {
        mensalidadesAluno.push({
          id: `${aluno.id}-${contador}`,
          alunoId: aluno.id,
          alunoNome: aluno.nome,
          mes: dataVencimento.getMonth() + 1,
          ano: dataVencimento.getFullYear(),
          valor: aluno.valorMensalidade,
          valorFinal: aluno.valorMensalidade,
          statusPagamento: 'Pendente',
          dataVencimento: dataVencimento.toISOString().split('T')[0],
          id_ct: 'ct1'
        });
      }
      
      return mensalidadesAluno;
    });
    
    setMensalidades(generatedMensalidades);
  }, [alunos]);

  // Atualizar turmas dos professores quando turmas mudam
  useEffect(() => {
    setProfessores(prev => prev.map(professor => ({
      ...professor,
      turmas: turmas
        .filter(turma => turma.professorId === professor.id)
        .map(turma => turma.id)
    })));
  }, [turmas]);

  const getDashboardStats = (filtroMes?: number, filtroAno?: number): DashboardStats => {
    const currentMonth = filtroMes || getCurrentMonth();
    const currentYear = filtroAno || getCurrentYear();
    
    // Filtrar mensalidades do mês
    const mensalidadesMes = mensalidades.filter(m => m.mes === currentMonth && m.ano === currentYear);
    const mensalidadesPagas = mensalidadesMes.filter(m => m.statusPagamento === 'Pago');
    const mensalidadesVencidas = mensalidades.filter(m => m.statusPagamento === 'Atrasado');
    
    // Filtrar vendas do mês
    const vendasMes = produtosVendidos.filter(v => {
      const dataVenda = new Date(v.dataVenda);
      return dataVenda.getMonth() + 1 === currentMonth && dataVenda.getFullYear() === currentYear;
    });
    
    // Calcular comissões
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
    
    return {
      totalAlunos: alunos.filter(a => a.status === 'Ativo').length,
      totalArrecadado: mensalidadesPagas.reduce((sum, m) => sum + m.valorFinal, 0),
      totalVencidas: mensalidadesVencidas.reduce((sum, m) => sum + m.valorFinal, 0),
      totalVendas: vendasMes.reduce((sum, v) => sum + (v.valor * v.quantidade), 0),
      totalComissoes
    };
  };

  const addTurma = (turma: Omit<Turma, 'id' | 'id_ct'>) => {
    const professor = professores.find(p => p.id === turma.professorId);
    const newTurma: Turma = {
      ...turma,
      id: `turma_${Date.now()}`,
      professorNome: professor?.nome,
      id_ct: 'ct1'
    };
    setTurmas(prev => [...prev, newTurma]);
  };

  const addAluno = (aluno: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>) => {
    const professor = professores.find(p => p.id === aluno.professorId);
    const turma = turmas.find(t => t.id === aluno.turmaId);
    
    const newAluno: Aluno = {
      ...aluno,
      id: `aluno_${Date.now()}`,
      professorNome: professor?.nome,
      turmaNome: turma?.nome,
      dataCadastro: new Date().toISOString().split('T')[0],
      id_ct: 'ct1'
    };
    setAlunos(prev => [...prev, newAluno]);
    
    // Gerar primeira mensalidade automaticamente (vence 30 dias após matrícula)
    if (aluno.status === 'Ativo') {
      const dataVencimento = new Date(aluno.dataMatricula);
      dataVencimento.setDate(dataVencimento.getDate() + 30);
      
      const primeiraMensalidade: Mensalidade = {
        id: `${newAluno.id}-1`,
        alunoId: newAluno.id,
        alunoNome: newAluno.nome,
        mes: dataVencimento.getMonth() + 1,
        ano: dataVencimento.getFullYear(),
        valor: aluno.valorMensalidade,
        valorFinal: aluno.valorMensalidade,
        statusPagamento: 'Pendente',
        dataVencimento: dataVencimento.toISOString().split('T')[0],
        id_ct: 'ct1'
      };
      
      setMensalidades(prev => [...prev, primeiraMensalidade]);
    }
  };

  const addProfessor = (professor: Omit<Professor, 'id' | 'id_ct' | 'turmas'>) => {
    const newProfessor: Professor = {
      ...professor,
      id: `professor_${Date.now()}`,
      turmas: [],
      id_ct: 'ct1'
    };
    setProfessores(prev => [...prev, newProfessor]);
  };

  const updateMensalidade = (mensalidadeId: string, updates: Partial<Mensalidade>) => {
    setMensalidades(prev => prev.map(m => 
      m.id === mensalidadeId ? { ...m, ...updates } : m
    ));
  };

  const deleteMensalidade = (mensalidadeId: string) => {
    setMensalidades(prev => prev.filter(m => m.id !== mensalidadeId));
  };

  const registrarPagamento = (mensalidadeId: string, formaPagamento: string) => {
    setMensalidades(prev => {
      const mensalidadesPrev = prev.map(m => 
        m.id === mensalidadeId 
          ? { ...m, statusPagamento: 'Pago' as const, dataPagamento: new Date().toISOString().split('T')[0], formaPagamento }
          : m
      );
      
      // Encontrar a mensalidade que foi paga
      const mensalidadePaga = mensalidadesPrev.find(m => m.id === mensalidadeId);
      if (mensalidadePaga) {
        const aluno = alunos.find(a => a.id === mensalidadePaga.alunoId);
        
        // Se o aluno está ativo, gerar próxima mensalidade
        if (aluno && aluno.status === 'Ativo') {
          const ultimaDataVencimento = new Date(mensalidadePaga.dataVencimento);
          const proximaDataVencimento = new Date(ultimaDataVencimento);
          proximaDataVencimento.setDate(proximaDataVencimento.getDate() + 30);
          
          // Verificar se já existe uma mensalidade para essa data
          const jaExiste = mensalidadesPrev.some(m => 
            m.alunoId === aluno.id && 
            m.dataVencimento === proximaDataVencimento.toISOString().split('T')[0]
          );
          
          if (!jaExiste) {
            const proximoNumero = mensalidadesPrev
              .filter(m => m.alunoId === aluno.id)
              .length + 1;
            
            const proximaMensalidade: Mensalidade = {
              id: `${aluno.id}-${proximoNumero}`,
              alunoId: aluno.id,
              alunoNome: aluno.nome,
              mes: proximaDataVencimento.getMonth() + 1,
              ano: proximaDataVencimento.getFullYear(),
              valor: aluno.valorMensalidade,
              valorFinal: aluno.valorMensalidade,
              statusPagamento: 'Pendente',
              dataVencimento: proximaDataVencimento.toISOString().split('T')[0],
              id_ct: 'ct1'
            };
            
            return [...mensalidadesPrev, proximaMensalidade];
          }
        }
      }
      
      return mensalidadesPrev;
    });
  };

  const getAlunosMatriculadosPorTurma = (turmaId: string) => {
    return alunos.filter(aluno => aluno.turmaId === turmaId && aluno.status === 'Ativo').length;
  };

  return {
    turmas,
    alunos,
    professores,
    mensalidades,
    produtosVendidos,
    getDashboardStats,
    addTurma,
    addAluno,
    addProfessor,
    registrarPagamento,
    updateMensalidade,
    deleteMensalidade,
    getAlunosMatriculadosPorTurma,
    setTurmas,
    setAlunos,
    setProfessores
  };
}
