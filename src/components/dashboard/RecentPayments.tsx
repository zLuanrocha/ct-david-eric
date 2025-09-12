
import { DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

interface Payment {
  id: number;
  aluno: string;
  valor: number;
  data: string;
  status: 'pago' | 'pendente' | 'atrasado';
}

const recentPayments: Payment[] = [
  { id: 1, aluno: "Carlos Silva", valor: 120, data: "22/04/2025", status: 'pago' },
  { id: 2, aluno: "Ana Rodrigues", valor: 120, data: "20/04/2025", status: 'pago' },
  { id: 3, aluno: "João Mendes", valor: 120, data: "01/05/2025", status: 'pendente' },
  { id: 4, aluno: "Mariana Costa", valor: 140, data: "15/04/2025", status: 'pago' },
  { id: 5, aluno: "Paulo Santos", valor: 120, data: "10/04/2025", status: 'atrasado' },
];

export function RecentPayments() {
  return (
    <div className="card-stats">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Pagamentos Recentes</h3>
        <button className="text-sm text-ctdavid-red hover:underline">Ver todos</button>
      </div>
      
      <div className="space-y-3">
        {recentPayments.map((payment) => (
          <div key={payment.id} className="flex items-center justify-between p-2 rounded-md hover:bg-ctdavid-gray/10">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-ctdavid-gray/20 flex items-center justify-center mr-3">
                <DollarSign size={16} className="text-ctdavid-light-gray" />
              </div>
              <div>
                <p className="text-sm font-medium">{payment.aluno}</p>
                <p className="text-xs text-ctdavid-light-gray">{payment.data}</p>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-sm font-medium">R$ {payment.valor.toFixed(2)}</p>
              <p className={cn(
                "text-xs",
                payment.status === 'pago' && "text-green-500",
                payment.status === 'pendente' && "text-yellow-500",
                payment.status === 'atrasado' && "text-ctdavid-red"
              )}>
                {payment.status === 'pago' && "Pago"}
                {payment.status === 'pendente' && "Pendente"}
                {payment.status === 'atrasado' && "Atrasado"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
