import { useState, useMemo } from "react";
import { Layout } from "@/components/layout/Layout";
import { Search, DollarSign, Edit, Trash2, Plus, Calendar, TrendingUp, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PagamentoForm } from "@/components/mensalidades/PagamentoForm";
import { EditarMensalidadeForm } from "@/components/mensalidades/EditarMensalidadeForm";
import { BuscaAlunoRapida } from "@/components/mensalidades/BuscaAlunoRapida";
import { PagamentoRapidoForm } from "@/components/mensalidades/PagamentoRapidoForm";
import { useAppData } from "@/hooks/useAppData";
import { useToast } from "@/hooks/use-toast";
import { Mensalidade, Aluno } from "@/types";

const MESES = [
  { value: "0", label: "Todos os meses" },
  { value: "1", label: "Janeiro" },
  { value: "2", label: "Fevereiro" },
  { value: "3", label: "Março" },
  { value: "4", label: "Abril" },
  { value: "5", label: "Maio" },
  { value: "6", label: "Junho" },
  { value: "7", label: "Julho" },
  { value: "8", label: "Agosto" },
  { value: "9", label: "Setembro" },
  { value: "10", label: "Outubro" },
  { value: "11", label: "Novembro" },
  { value: "12", label: "Dezembro" },
];

export default function Mensalidades() {
  const currentYear = new Date().getFullYear();
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [filtroMes, setFiltroMes] = useState("0");
  const [filtroAno, setFiltroAno] = useState(currentYear.toString());
  const [isAddingPagamento, setIsAddingPagamento] = useState(false);
  const [editingMensalidade, setEditingMensalidade] = useState<Mensalidade | null>(null);
  const [selectedAlunoForPayment, setSelectedAlunoForPayment] = useState<Aluno | null>(null);
  const { alunos, mensalidades, loading, registrarPagamento, updateMensalidade, deleteMensalidade } = useAppData();
  const { toast } = useToast();
  
  // Anos disponíveis (últimos 3 anos + próximos 2)
  const anosDisponiveis = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i);

  // Filtros reativos com useMemo para otimização
  const filteredMensalidades = useMemo(() => {
    return mensalidades
      .filter(mensalidade => {
        // Filtro por nome do aluno (case insensitive)
        const nomeMatch = searchTerm ? 
          (mensalidade.alunoNome || '').toLowerCase().includes(searchTerm.toLowerCase()) : 
          true;
        
        // Filtro por status
        const statusMatch = filtroStatus === "Todos" ? 
          true : 
          mensalidade.statusPagamento === filtroStatus;
        
        // Filtro por mês
        const mesMatch = filtroMes === "0" ? 
          true : 
          mensalidade.mes === parseInt(filtroMes);
        
        // Filtro por ano
        const anoMatch = mensalidade.ano === parseInt(filtroAno);
        
        return nomeMatch && statusMatch && mesMatch && anoMatch;
      })
      .sort((a, b) => new Date(b.dataVencimento).getTime() - new Date(a.dataVencimento).getTime());
  }, [mensalidades, searchTerm, filtroStatus, filtroMes, filtroAno]);

  // Resumo financeiro reativo
  const resumoFinanceiro = useMemo(() => {
    const mensalidadesPagas = filteredMensalidades.filter(m => m.statusPagamento === 'Pago');
    const totalPago = mensalidadesPagas.reduce((sum, m) => sum + m.valorFinal, 0);
    const quantidadePagas = mensalidadesPagas.length;
    const totalMensalidades = filteredMensalidades.length;

    return {
      quantidadePagas,
      totalPago,
      totalMensalidades,
      percentualPago: totalMensalidades > 0 ? (quantidadePagas / totalMensalidades) * 100 : 0
    };
  }, [filteredMensalidades]);

  const handleSubmitPagamento = async (pagamentoData: any) => {
    try {
      // Buscar a mensalidade existente
      const mensalidadeExistente = mensalidades.find(m => 
        m.alunoId === pagamentoData.alunoId && 
        m.mes === pagamentoData.mes && 
        m.ano === pagamentoData.ano
      );

      if (mensalidadeExistente) {
        // Se existe, apenas registrar o pagamento
        await registrarPagamento(mensalidadeExistente.id, pagamentoData.formaPagamento);
      }
      
      toast({
        title: "✅ Pagamento registrado com sucesso!",
        description: `Mensalidade de ${pagamentoData.mes}/${pagamentoData.ano} registrada para o aluno.`,
      });
      
      setIsAddingPagamento(false);
      setSelectedAlunoForPayment(null);
    } catch (error) {
      console.error('Erro ao registrar pagamento:', error);
      toast({
        title: "Erro ao registrar pagamento",
        description: "Ocorreu um erro ao salvar o pagamento. Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleUpdateMensalidade = (mensalidadeData: Partial<Mensalidade>) => {
    if (editingMensalidade) {
      updateMensalidade(editingMensalidade.id, mensalidadeData);
      toast({
        title: "Mensalidade atualizada",
        description: "Os dados da mensalidade foram atualizados com sucesso.",
      });
      setEditingMensalidade(null);
    }
  };

  const handleDeleteMensalidade = (id: string) => {
    deleteMensalidade(id);
    toast({
      title: "Mensalidade excluída",
      description: "A mensalidade foi excluída com sucesso.",
      variant: "destructive",
    });
  };

  const handleAlunoSelectForPayment = (aluno: Aluno) => {
    setSelectedAlunoForPayment(aluno);
    setIsAddingPagamento(false);
  };

  const mesAtualNome = MESES.find(m => m.value === filtroMes)?.label || "Todos os meses";

  return (
    <Layout title="Mensalidades">
      <div className="space-y-6">
        {selectedAlunoForPayment ? (
          <PagamentoRapidoForm
            aluno={selectedAlunoForPayment}
            onSubmit={handleSubmitPagamento}
            onCancel={() => setSelectedAlunoForPayment(null)}
          />
        ) : isAddingPagamento ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Registrar Pagamento</CardTitle>
            </CardHeader>
            <CardContent>
              <PagamentoForm 
                alunos={alunos}
                onSubmit={handleSubmitPagamento}
                onCancel={() => setIsAddingPagamento(false)}
              />
            </CardContent>
          </Card>
        ) : editingMensalidade ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Editar Mensalidade</CardTitle>
            </CardHeader>
            <CardContent>
              <EditarMensalidadeForm 
                mensalidade={editingMensalidade}
                onSubmit={handleUpdateMensalidade}
                onCancel={() => setEditingMensalidade(null)}
              />
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Busca Rápida de Aluno */}
            <Card className="bg-gradient-to-r from-ctdavid-red/10 to-ctdavid-red/5 border-ctdavid-red/30">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-ctdavid-white">
                  <Zap className="h-5 w-5 text-ctdavid-red" />
                  Registro Rápido de Pagamento
                </CardTitle>
                <p className="text-sm text-ctdavid-light-gray">
                  Digite o nome do aluno para registrar o pagamento em segundos
                </p>
              </CardHeader>
              <CardContent>
                <BuscaAlunoRapida 
                  alunos={alunos}
                  onAlunoSelect={handleAlunoSelectForPayment}
                />
              </CardContent>
            </Card>

            {/* Resumo Financeiro */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-ctdavid-light-gray">Mensalidades Pagas</p>
                      <p className="text-2xl font-bold text-green-500">{resumoFinanceiro.quantidadePagas}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-500" />
                  </div>
                  <p className="text-xs text-ctdavid-light-gray mt-1">
                    de {resumoFinanceiro.totalMensalidades} total
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-ctdavid-light-gray">Valor Recebido</p>
                      <p className="text-2xl font-bold text-ctdavid-white">R$ {resumoFinanceiro.totalPago.toFixed(2)}</p>
                    </div>
                    <DollarSign className="h-8 w-8 text-ctdavid-red" />
                  </div>
                  <p className="text-xs text-ctdavid-light-gray mt-1">
                    Período: {mesAtualNome}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-ctdavid-light-gray">Taxa de Pagamento</p>
                      <p className="text-2xl font-bold text-ctdavid-white">{resumoFinanceiro.percentualPago.toFixed(1)}%</p>
                    </div>
                    <Calendar className="h-8 w-8 text-blue-500" />
                  </div>
                  <div className="w-full bg-ctdavid-gray/20 rounded-full h-2 mt-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${resumoFinanceiro.percentualPago}%` }}
                    ></div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
                <CardContent className="p-4 flex items-center justify-center">
                  <Button 
                    onClick={() => setIsAddingPagamento(true)}
                    className="bg-ctdavid-red hover:bg-ctdavid-red/80 text-white w-full"
                    variant="outline"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Método Tradicional
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Filtros */}
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              <div className="flex flex-col md:flex-row gap-4 flex-1">
                {/* Busca por nome */}
                <div className="relative flex-1">
                  <Search className="absolute top-2.5 left-3 h-4 w-4 text-ctdavid-light-gray" />
                  <Input
                    placeholder="Buscar por nome do aluno..."
                    className="pl-10 bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                    value={searchTerm}
                    onInput={(e) => setSearchTerm((e.target as HTMLInputElement).value)}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* Filtro de mês */}
                <div className="w-full md:w-48">
                  <Select value={filtroMes} onValueChange={setFiltroMes}>
                    <SelectTrigger className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white">
                      <SelectValue placeholder="Selecionar mês" />
                    </SelectTrigger>
                    <SelectContent className="bg-ctdavid-black border-ctdavid-gray/20">
                      {MESES.map((mes) => (
                        <SelectItem 
                          key={mes.value} 
                          value={mes.value}
                          className="text-ctdavid-white hover:bg-ctdavid-gray/20"
                        >
                          {mes.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Filtro de ano */}
                <div className="w-full md:w-32">
                  <Select value={filtroAno} onValueChange={setFiltroAno}>
                    <SelectTrigger className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white">
                      <SelectValue placeholder="Ano" />
                    </SelectTrigger>
                    <SelectContent className="bg-ctdavid-black border-ctdavid-gray/20">
                      {anosDisponiveis.map((ano) => (
                        <SelectItem 
                          key={ano} 
                          value={ano.toString()}
                          className="text-ctdavid-white hover:bg-ctdavid-gray/20"
                        >
                          {ano}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Filtro de status */}
                <div className="flex gap-2 flex-wrap">
                  {["Todos", "Pago", "Pendente", "Atrasado"].map((status) => (
                    <button
                      key={status}
                      className={`px-3 py-1.5 text-sm rounded-md whitespace-nowrap ${
                        filtroStatus === status 
                          ? 'bg-ctdavid-red text-white' 
                          : 'bg-ctdavid-black/50 text-ctdavid-light-gray hover:bg-ctdavid-gray/30'
                      }`}
                      onClick={() => setFiltroStatus(status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tabela de mensalidades */}
            <div className="rounded-lg overflow-hidden border border-ctdavid-gray/20">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-ctdavid-black">
                    <tr>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Aluno</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Mês/Ano</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Valor</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Vencimento</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Pagamento</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Forma</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Status</th>
                      <th className="py-3 px-4 text-left text-sm font-semibold">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMensalidades.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-8 px-4 text-center text-ctdavid-light-gray">
                          {searchTerm || filtroMes !== "0" || filtroStatus !== "Todos" 
                            ? "Nenhuma mensalidade encontrada com os filtros aplicados." 
                            : "Nenhuma mensalidade cadastrada."
                          }
                        </td>
                      </tr>
                    ) : (
                      filteredMensalidades.map((mensalidade) => (
                        <tr key={mensalidade.id} className="border-t border-ctdavid-gray/20 hover:bg-ctdavid-black/30">
                          <td className="py-3 px-4 text-sm">{mensalidade.alunoNome}</td>
                          <td className="py-3 px-4 text-sm">{mensalidade.mes}/{mensalidade.ano}</td>
                          <td className="py-3 px-4 text-sm">R$ {mensalidade.valorFinal.toFixed(2)}</td>
                          <td className="py-3 px-4 text-sm">{new Date(mensalidade.dataVencimento).toLocaleDateString('pt-BR')}</td>
                          <td className="py-3 px-4 text-sm">
                            {mensalidade.dataPagamento ? new Date(mensalidade.dataPagamento).toLocaleDateString('pt-BR') : '-'}
                          </td>
                          <td className="py-3 px-4 text-sm">{mensalidade.formaPagamento || '-'}</td>
                          <td className="py-3 px-4 text-sm">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              mensalidade.statusPagamento === 'Pago' 
                                ? 'bg-green-500/20 text-green-500'
                                : mensalidade.statusPagamento === 'Pendente'
                                  ? 'bg-yellow-500/20 text-yellow-500'
                                  : 'bg-red-500/20 text-ctdavid-red'
                            }`}>
                              {mensalidade.statusPagamento}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm">
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => setEditingMensalidade(mensalidade)}
                                className="p-1 hover:bg-ctdavid-gray/20 rounded-md"
                              >
                                <Edit size={16} className="text-ctdavid-light-gray" />
                              </button>
                              <button 
                                onClick={() => handleDeleteMensalidade(mensalidade.id)}
                                className="p-1 hover:bg-ctdavid-gray/20 rounded-md"
                              >
                                <Trash2 size={16} className="text-ctdavid-red" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
