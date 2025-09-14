
import { useState } from "react";
import { User, DollarSign, ShoppingCart, Store, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentPayments } from "@/components/dashboard/RecentPayments";
import { ModalidadesChart } from "@/components/dashboard/ModalidadesChart";
import { FaturamentoChart } from "@/components/dashboard/FaturamentoChart";
import { Layout } from "@/components/layout/Layout";
import { useAppData } from "@/hooks/useAppData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const currentDate = new Date();
  const [filtroMes, setFiltroMes] = useState(currentDate.getMonth() + 1);
  const [filtroAno, setFiltroAno] = useState(currentDate.getFullYear());
  
  const { getDashboardStats, mensalidades, alunos, professores, loading } = useAppData();
  const stats = getDashboardStats(filtroMes, filtroAno);

  // Dados para gráficos
  const mensalidadesChart = mensalidades.reduce((acc, mensalidade) => {
    if (mensalidade.mes === filtroMes && mensalidade.ano === filtroAno) {
      const status = mensalidade.statusPagamento;
      acc[status] = (acc[status] || 0) + mensalidade.valorFinal;
    }
    return acc;
  }, {} as Record<string, number>);

  const chartMensalidades = [
    { name: 'Recebidas', value: mensalidadesChart.Pago || 0, color: '#4CAF50' },
    { name: 'Pendentes', value: mensalidadesChart.Pendente || 0, color: '#FFC107' },
    { name: 'Atrasadas', value: mensalidadesChart.Atrasado || 0, color: '#E53935' },
  ];

  const alunosPorProfessor = professores.map(professor => {
    const alunosCount = alunos.filter(aluno => 
      aluno.professorId === professor.id && aluno.status === 'Ativo'
    ).length;
    
    return {
      name: professor.nome,
      alunos: alunosCount,
      color: professor.id === '1' ? '#E53935' : professor.id === '2' ? '#444444' : '#888888'
    };
  });

  const meses = [
    { value: 1, label: 'Janeiro' },
    { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' },
    { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' },
    { value: 12, label: 'Dezembro' }
  ];

  const anos = [2023, 2024, 2025];

  return (
    <Layout title="Dashboard">
      <div className="mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <h1 className="text-2xl font-bold text-ctdavid-white">Dashboard</h1>
          <div className="flex gap-3">
            <Select value={filtroMes.toString()} onValueChange={(value) => setFiltroMes(Number(value))}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Mês" />
              </SelectTrigger>
              <SelectContent>
                {meses.map((mes) => (
                  <SelectItem key={mes.value} value={mes.value.toString()}>
                    {mes.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={filtroAno.toString()} onValueChange={(value) => setFiltroAno(Number(value))}>
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                {anos.map((ano) => (
                  <SelectItem key={ano} value={ano.toString()}>
                    {ano}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6 animate-fade-in">
        <StatCard 
          title="Total de Alunos Ativos" 
          value={stats.totalAlunos.toString()} 
          icon={<User size={24} className="text-ctdavid-red" />}
          trend={{ value: 8, up: true }}
        />
        <StatCard 
          title="Arrecadado no Mês" 
          value={`R$ ${stats.totalArrecadado.toFixed(2)}`} 
          icon={<DollarSign size={24} className="text-ctdavid-red" />}
          trend={{ value: 12, up: true }}
        />
        <StatCard 
          title="Mensalidades Vencidas" 
          value={`R$ ${stats.totalVencidas.toFixed(2)}`} 
          icon={<TrendingUp size={24} className="text-ctdavid-red" />}
          trend={{ value: 5, up: false }}
        />
        <StatCard 
          title="Vendas da Loja" 
          value={`R$ ${stats.totalVendas.toFixed(2)}`} 
          icon={<ShoppingCart size={24} className="text-ctdavid-red" />}
          trend={{ value: 15, up: true }}
        />
        <StatCard 
          title="Comissões a Pagar" 
          value={`R$ ${stats.totalComissoes.toFixed(2)}`} 
          icon={<Store size={24} className="text-ctdavid-red" />}
          trend={{ value: 3, up: true }}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="card-stats h-[400px]">
          <CardHeader>
            <CardTitle>Status das Mensalidades</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={chartMensalidades}>
                <CartesianGrid strokeDasharray="3 3" stroke="#444444" />
                <XAxis dataKey="name" stroke="#888888" />
                <YAxis stroke="#888888" tickFormatter={value => `R$ ${(value/1000)}k`} />
                <Tooltip 
                  formatter={(value) => [`R$ ${typeof value === 'number' ? value.toFixed(2) : value}`, 'Valor']}
                  contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
                />
                <Bar dataKey="value" fill="#E53935" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="card-stats h-[400px]">
          <CardHeader>
            <CardTitle>Alunos por Professor</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height="85%">
              <PieChart>
                <Pie
                  data={alunosPorProfessor}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="alunos"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {alunosPorProfessor.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentPayments />
        
        <div className="card-stats">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Mensalidades em Atraso</h3>
            <button className="text-sm text-ctdavid-red hover:underline">Ver todos</button>
          </div>
          
          <div className="space-y-3">
            {mensalidades
              .filter(m => m.statusPagamento === 'Atrasado')
              .slice(0, 3)
              .map((mensalidade) => (
                <div key={mensalidade.id} className="flex items-center justify-between p-2 rounded-md hover:bg-ctdavid-gray/10">
                  <div>
                    <p className="text-sm font-medium">{mensalidade.alunoNome}</p>
                    <p className="text-xs text-ctdavid-red">
                      Vencido em {new Date(mensalidade.dataVencimento).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <p className="text-sm font-medium">R$ {mensalidade.valorFinal.toFixed(2)}</p>
                </div>
              ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
