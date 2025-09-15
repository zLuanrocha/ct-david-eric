
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppData } from "@/hooks/useAppData";

export function RecentPayments() {
  const { mensalidades } = useAppData();
  
  const recentPayments = mensalidades
    .filter(m => m.statusPagamento === 'Pago' && m.dataPagamento)
    .sort((a, b) => new Date(b.dataPagamento!).getTime() - new Date(a.dataPagamento!).getTime())
    .slice(0, 5)
    .map(m => ({
      id: m.id,
      aluno: m.alunoNome || 'Aluno não informado',
      valor: m.valorFinal,
      data: m.dataPagamento!,
      status: m.statusPagamento as 'Pago' | 'Pendente' | 'Atrasado'
    }));

  return (
    <Card className="card-stats">
      <CardHeader className="pb-3">
        <CardTitle>Pagamentos Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentPayments.length > 0 ? recentPayments.map((payment) => (
            <div key={payment.id} className="flex items-center justify-between p-2 rounded-md hover:bg-ctdavid-gray/10">
              <div>
                <p className="text-sm font-medium">{payment.aluno}</p>
                <p className="text-xs text-ctdavid-light-gray">
                  {new Date(payment.data).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">R$ {payment.valor.toFixed(2)}</p>
                <p className={`text-xs ${
                  payment.status === 'Pago' ? 'text-green-500' : 
                  payment.status === 'Pendente' ? 'text-yellow-500' : 'text-red-500'
                }`}>
                  {payment.status}
                </p>
              </div>
            </div>
          )) : (
            <p className="text-sm text-ctdavid-light-gray">Nenhum pagamento recente encontrado.</p>
          )}
        </div>
        
        <div className="mt-4 pt-3 border-t border-ctdavid-gray/20">
          <button className="text-sm text-ctdavid-red hover:underline">
            Ver todos os pagamentos
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
