import { useState, useMemo } from "react";
import { User, DollarSign, ShoppingCart, Store, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentPayments } from "@/components/dashboard/RecentPayments";
import { ModalidadesChart } from "@/components/dashboard/ModalidadesChart";
import { FaturamentoChart } from "@/components/dashboard/FaturamentoChart";
import { VendasLojaChart } from "@/components/dashboard/VendasLojaChart";
import { Aniversariantes } from "@/components/dashboard/Aniversariantes";
import { Layout } from "@/components/layout/Layout";
import { useAppData } from "@/hooks/useAppData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Dashboard() {
  const currentDate = new Date();
  const [filtroMes, setFiltroMes] = useState(currentDate.getMonth() + 1);
  const [filtroAno, setFiltroAno] = useState(currentDate.getFullYear());
  
  const { getDashboardStats, getFaturamentoMensal, mensalidades, alunos, professores, produtosVendidos, loading } = useAppData();
  const stats = getDashboardStats(filtroMes, filtroAno);

  // Chart mensalidades (usando useMemo para otimizar)
  const chartMensalidades = useMemo(() => {
    const result = mensalidades.reduce((acc, mensalidade) => {
      if (mensalidade.mes === filtroMes && mensalidade.ano === filtroAno) {
        const status = mensalidade.statusPagamento;
        acc[status] = (acc[status] || 0) + mensalidade.valorFinal;
      }
      return acc;
    }, {} as Record<string, number>);

    return [
      { name: "Recebidas", value: result.Pago || 0, color: "#4CAF50" },
      { name: "Pendentes", value: result.Pendente || 0, color: "#FFC107" },
      { name: "Atrasadas", value: result.Atrasado || 0, color: "#E53935" },
    ];
  }, [mensalidades, filtroMes, filtroAno]);

  // Chart faturamento mensal
  const faturamentoMensal = useMemo(() => {
    return getFaturamentoMensal();
  }, [getFaturamentoMensal]);

  // Chart vendas da loja por produto
  const chartVendasLoja = useMemo(() => {
    const vendasDoMes = produtosVendidos.filter(venda => {
      const dataVenda = new Date(venda.dataVenda);
      return dataVenda.getMonth() + 1 === filtroMes && dataVenda.getFullYear() === filtroAno;
    });

    const vendasPorProduto = vendasDoMes.reduce((acc, venda) => {
      const produto = venda.produto;
      acc[produto] = (acc[produto] || 0) + venda.valor * venda.quantidade;
      return acc;
    }, {} as Record<string, number>);

    const cores = ["#E53935", "#4CAF50", "#2196F3", "#FFC107", "#9C27B0", "#FF5722", "#00BCD4"];
    
    return Object.entries(vendasPorProduto).map(([produto, valor], index) => ({
      name: produto,
      value: valor,
      color: cores[index % cores.length]
    }));
  }, [produtosVendidos, filtroMes, filtroAno]);

  const meses = [
    { value: 1, label: "Janeiro" },
    { value: 2, label: "Fevereiro" },
    { value: 3, label: "Março" },
    { value: 4, label: "Abril" },
    { value: 5, label: "Maio" },
    { value: 6, label: "Junho" },
    { value: 7, label: "Julho" },
    { value: 8, label: "Agosto" },
    { value: 9, label: "Setembro" },
    { value: 10, label: "Outubro" },
    { value: 11, label: "Novembro" },
    { value: 12, label: "Dezembro" },
  ];

  const anos = [2023, 2024, 2025];

  return (
    <Layout title="Dashboard">
      {/* Filtros */}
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

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6 animate-fade-in">
        <StatCard 
          title="Total de Alunos Ativos" 
          value={stats.totalAlunos.toString()} 
          icon={<User size={24} className="text-ctdavid-red" />}
          trend={stats.totalAlunosTrend}
        />
        <StatCard 
          title="Arrecadado no Mês" 
          value={`R$ ${stats.totalArrecadado.toFixed(2)}`} 
          icon={<DollarSign size={24} className="text-ctdavid-red" />}
          trend={stats.totalArrecadadoTrend}
        />
        <StatCard 
          title="Mensalidades Vencidas" 
          value={`R$ ${stats.totalVencidas.toFixed(2)}`} 
          icon={<TrendingUp size={24} className="text-ctdavid-red" />}
        />
        <StatCard 
          title="Vendas da Loja" 
          value={`R$ ${stats.totalVendas.toFixed(2)}`} 
          icon={<ShoppingCart size={24} className="text-ctdavid-red" />}
          trend={stats.totalVendasTrend}
        />
        <StatCard 
          title="Comissões a Pagar" 
          value={`R$ ${stats.totalComissoes.toFixed(2)}`} 
          icon={<Store size={24} className="text-ctdavid-red" />}
        />
      </div>
      
      {/* Gráficos principais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card-stats">
          <h3 className="font-semibold text-ctdavid-white mb-4">Status das Mensalidades</h3>
          <FaturamentoChart data={stats.chartData} />
        </div>
        <div className="card-stats">
          <h3 className="font-semibold text-ctdavid-white mb-4">Faturamento Mensal</h3>
          <ModalidadesChart data={faturamentoMensal} />
        </div>
      </div>

      {/* Segundo bloco de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card-stats">
          <h3 className="font-semibold text-ctdavid-white mb-4">Vendas da Loja</h3>
          <VendasLojaChart data={chartVendasLoja} />
        </div>

        <RecentPayments />
      </div>

      {/* Terceiro bloco - Aniversariantes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Aniversariantes alunos={alunos} mesAtual={filtroMes} />
      </div>
      
      {/* Mensalidades atrasadas */}
      <div className="card-stats">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Mensalidades em Atraso</h3>
          <button className="text-sm text-ctdavid-red hover:underline">Ver todos</button>
        </div>
        
        <div className="space-y-3">
          {mensalidades
            .filter((m) => m.statusPagamento === "Atrasado")
            .slice(0, 3)
            .map((mensalidade) => (
              <div
                key={mensalidade.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-ctdavid-gray/10"
              >
                <div>
                  <p className="text-sm font-medium">{mensalidade.alunoNome}</p>
                  <p className="text-xs text-ctdavid-red">
                    Vencido em {new Date(mensalidade.dataVencimento).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <p className="text-sm font-medium">R$ {mensalidade.valorFinal.toFixed(2)}</p>
              </div>
            ))}
        </div>
      </div>
    </Layout>
  );
}
