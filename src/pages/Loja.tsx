
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Search, Package, Edit, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProdutoForm } from "@/components/loja/ProdutoForm";
import { VendaForm } from "@/components/loja/VendaForm";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Produto {
  id: string;
  nome: string;
  categoria: "Roupas" | "Acessórios" | "Suplementos";
  preco: number;
  estoque: number;
}

const mockProdutos: Produto[] = [
  { id: "1", nome: "Luva de Boxe 12oz", categoria: "Acessórios", preco: 180.00, estoque: 15 },
  { id: "2", nome: "Luva de MMA", categoria: "Acessórios", preco: 160.00, estoque: 8 },
  { id: "3", nome: "Camiseta CT David Eric", categoria: "Roupas", preco: 60.00, estoque: 25 },
  { id: "4", nome: "Shorts Muay Thai", categoria: "Roupas", preco: 70.00, estoque: 3 },
  { id: "5", nome: "Protetor Bucal", categoria: "Acessórios", preco: 20.00, estoque: 2 },
  { id: "6", nome: "Bandagem 5m", categoria: "Acessórios", preco: 25.00, estoque: 20 },
];

interface Venda {
  id: string;
  produto: string;
  quantidade: number;
  valor: number;
  data: string;
  cliente: string;
  formaPagamento: string;
}

const mockVendas: Venda[] = [
  { id: "1", produto: "Luva de Boxe 12oz", quantidade: 1, valor: 180.00, data: "2025-04-25", cliente: "Ana Silva", formaPagamento: "Cartão" },
  { id: "2", produto: "Camiseta CT David Eric", quantidade: 2, valor: 120.00, data: "2025-04-24", cliente: "Bruno Santos", formaPagamento: "PIX" },
  { id: "3", produto: "Shorts Muay Thai", quantidade: 1, valor: 70.00, data: "2025-04-23", cliente: "Carlos Oliveira", formaPagamento: "Dinheiro" },
  { id: "4", produto: "Protetor Bucal", quantidade: 2, valor: 40.00, data: "2025-04-22", cliente: "Daniel Pereira", formaPagamento: "PIX" },
  { id: "5", produto: "Bandagem 5m", quantidade: 3, valor: 75.00, data: "2025-04-21", cliente: "Eduardo Costa", formaPagamento: "Cartão" },
];

export default function Loja() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("produtos");
  const [produtos, setProdutos] = useState<Produto[]>(mockProdutos);
  const [vendas, setVendas] = useState<Venda[]>(mockVendas);
  const [isAddingProduto, setIsAddingProduto] = useState(false);
  const [isAddingVenda, setIsAddingVenda] = useState(false);
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{open: boolean, produto: Produto | null, venda: Venda | null}>({
    open: false,
    produto: null,
    venda: null
  });
  const { toast } = useToast();

  const filteredProdutos = produtos.filter(produto =>
    produto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    produto.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const produtosBaixoEstoque = produtos.filter(p => p.estoque <= 5);

  const handleSubmitProduto = (produtoData: Omit<Produto, 'id'>) => {
    if (selectedProduto) {
      // Editar produto existente
      setProdutos(prev => prev.map(p => 
        p.id === selectedProduto.id 
          ? { ...produtoData, id: selectedProduto.id }
          : p
      ));
      setSelectedProduto(null);
      toast({
        title: "Produto atualizado",
        description: "O produto foi atualizado com sucesso.",
      });
    } else {
      // Adicionar novo produto
      const newProduto = {
        ...produtoData,
        id: `produto_${Date.now()}`,
      };
      setProdutos([...produtos, newProduto]);
      toast({
        title: "Produto adicionado",
        description: "O produto foi adicionado com sucesso.",
      });
    }
    setIsAddingProduto(false);
  };

  const handleSubmitVenda = (vendaData: Omit<Venda, 'id'>) => {
    const produto = produtos.find(p => p.nome === vendaData.produto);
    
    if (!produto) {
      toast({
        title: "Erro na venda",
        description: "Produto não encontrado.",
        variant: "destructive",
      });
      return;
    }

    if (produto.estoque < vendaData.quantidade) {
      toast({
        title: "Estoque insuficiente",
        description: `Apenas ${produto.estoque} unidades disponíveis em estoque.`,
        variant: "destructive",
      });
      return;
    }

    const newVenda = {
      ...vendaData,
      id: `venda_${Date.now()}`,
    };
    setVendas([newVenda, ...vendas]);
    
    // Atualizar estoque do produto
    setProdutos(prev => prev.map(p => 
      p.nome === vendaData.produto 
        ? { ...p, estoque: p.estoque - vendaData.quantidade }
        : p
    ));
    
    toast({
      title: "Venda registrada",
      description: "A venda foi registrada com sucesso e o estoque foi atualizado.",
    });
    
    setIsAddingVenda(false);
  };

  const handleEditProduto = (produto: Produto) => {
    setSelectedProduto(produto);
    setIsAddingProduto(true);
  };

  const handleDeleteProduto = (produto: Produto) => {
    setDeleteConfirm({ open: true, produto, venda: null });
  };

  const handleDeleteVenda = (venda: Venda) => {
    setDeleteConfirm({ open: true, produto: null, venda });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirm.produto) {
      setProdutos(prev => prev.filter(p => p.id !== deleteConfirm.produto?.id));
      toast({
        title: "Produto excluído",
        description: "O produto foi excluído com sucesso.",
        variant: "destructive",
      });
    }
    
    if (deleteConfirm.venda) {
      setVendas(prev => prev.filter(v => v.id !== deleteConfirm.venda?.id));
      toast({
        title: "Venda excluída",
        description: "A venda foi excluída com sucesso.",
        variant: "destructive",
      });
    }
    
    setDeleteConfirm({ open: false, produto: null, venda: null });
  };

  return (
    <Layout title="Gestão de Loja">
      <div className="space-y-6">
        {/* Alerta de produtos com estoque baixo */}
        {produtosBaixoEstoque.length > 0 && (
          <Card className="border-ctdavid-red/50 bg-ctdavid-red/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-ctdavid-red flex items-center gap-2">
                <Package size={18} />
                Alerta de Estoque Baixo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-ctdavid-light-gray mb-2">
                Os seguintes produtos possuem estoque baixo (≤5 unidades):
              </p>
              <div className="flex flex-wrap gap-2">
                {produtosBaixoEstoque.map((produto) => (
                  <Badge key={produto.id} variant="destructive" className="bg-ctdavid-red/20 text-ctdavid-red">
                    {produto.nome} ({produto.estoque} unidades)
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-ctdavid-black">
            <TabsTrigger value="produtos">Produtos</TabsTrigger>
            <TabsTrigger value="vendas">Vendas</TabsTrigger>
          </TabsList>
          
          <TabsContent value="produtos" className="mt-4">
            {isAddingProduto ? (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>{selectedProduto ? 'Editar Produto' : 'Novo Produto'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ProdutoForm
                    initialData={selectedProduto || undefined}
                    onSubmit={handleSubmitProduto}
                    onCancel={() => {
                      setIsAddingProduto(false);
                      setSelectedProduto(null);
                    }}
                  />
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="relative w-full md:w-96">
                    <Search className="absolute top-2.5 left-3 h-4 w-4 text-ctdavid-light-gray" />
                    <Input
                      placeholder="Buscar produtos..."
                      className="pl-10 bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Button 
                    onClick={() => setIsAddingProduto(true)}
                    className="bg-ctdavid-red hover:bg-ctdavid-red/80 text-white"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Novo Produto
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProdutos.map((produto) => (
                    <Card key={produto.id} className={`bg-ctdavid-black/50 border-ctdavid-gray/20 ${produto.estoque <= 5 ? 'ring-2 ring-ctdavid-red/50' : ''}`}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <h3 className="font-semibold text-ctdavid-white mb-1">{produto.nome}</h3>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {produto.categoria}
                              </Badge>
                              {produto.estoque <= 5 && (
                                <Badge variant="destructive" className="text-xs bg-ctdavid-red">
                                  Baixo estoque
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditProduto(produto)}
                              className="h-8 w-8 p-0"
                              title="Editar produto"
                            >
                              <Edit size={14} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteProduto(produto)}
                              className="h-8 w-8 p-0 text-ctdavid-red hover:text-ctdavid-red"
                              title="Excluir produto"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-ctdavid-light-gray">Preço:</span>
                            <span className="font-medium text-ctdavid-white">R$ {produto.preco.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-ctdavid-light-gray">Estoque:</span>
                            <span className={`font-medium ${produto.estoque <= 5 ? 'text-ctdavid-red' : produto.estoque <= 10 ? 'text-yellow-500' : 'text-ctdavid-white'}`}>
                              {produto.estoque} unidades
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </TabsContent>
          
          <TabsContent value="vendas" className="mt-4">
            {isAddingVenda ? (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Nova Venda</CardTitle>
                </CardHeader>
                <CardContent>
                  <VendaForm
                    produtos={produtos}
                    onSubmit={handleSubmitVenda}
                    onCancel={() => setIsAddingVenda(false)}
                  />
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-ctdavid-white">Vendas Realizadas</h3>
                  <Button 
                    onClick={() => setIsAddingVenda(true)}
                    className="bg-ctdavid-red hover:bg-ctdavid-red/80 text-white"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Nova Venda
                  </Button>
                </div>
                
                <Card>
                  <CardContent className="pt-6">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-ctdavid-black/50">
                          <tr>
                            <th className="py-3 px-4 text-left text-sm font-semibold">Data</th>
                            <th className="py-3 px-4 text-left text-sm font-semibold">Produto</th>
                            <th className="py-3 px-4 text-left text-sm font-semibold">Cliente</th>
                            <th className="py-3 px-4 text-left text-sm font-semibold">Quantidade</th>
                            <th className="py-3 px-4 text-left text-sm font-semibold">Valor Total</th>
                            <th className="py-3 px-4 text-left text-sm font-semibold">Pagamento</th>
                            <th className="py-3 px-4 text-left text-sm font-semibold">Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vendas.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-8 text-center text-ctdavid-light-gray">
                                Nenhuma venda registrada ainda.
                              </td>
                            </tr>
                          ) : (
                            vendas.map((venda) => (
                              <tr key={venda.id} className="border-t border-ctdavid-gray/20">
                                <td className="py-3 px-4 text-sm">{new Date(venda.data).toLocaleDateString('pt-BR')}</td>
                                <td className="py-3 px-4 text-sm">{venda.produto}</td>
                                <td className="py-3 px-4 text-sm">{venda.cliente}</td>
                                <td className="py-3 px-4 text-sm">{venda.quantidade}</td>
                                <td className="py-3 px-4 text-sm font-medium">R$ {venda.valor.toFixed(2)}</td>
                                <td className="py-3 px-4 text-sm">{venda.formaPagamento}</td>
                                <td className="py-3 px-4 text-sm">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDeleteVenda(venda)}
                                    className="h-8 w-8 p-0 text-ctdavid-red hover:text-ctdavid-red"
                                    title="Excluir venda"
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, produto: null, venda: null })}
        title={deleteConfirm.produto ? "Excluir Produto" : "Excluir Venda"}
        description={
          deleteConfirm.produto 
            ? `Tem certeza que deseja excluir o produto "${deleteConfirm.produto?.nome}"? Esta ação não pode ser desfeita.`
            : `Tem certeza que deseja excluir esta venda? Esta ação não pode ser desfeita.`
        }
        onConfirm={handleConfirmDelete}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </Layout>
  );
}
