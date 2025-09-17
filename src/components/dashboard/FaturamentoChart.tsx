
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface FaturamentoChartProps {
  data?: {
    recebidas: number;
    pendentes: number;
    atrasadas: number;
  };
}

export function FaturamentoChart({ data }: FaturamentoChartProps) {
  const chartData = data ? [
    { name: 'Recebidas', valor: data.recebidas },
    { name: 'Pendentes', valor: data.pendentes },
    { name: 'Atrasadas', valor: data.atrasadas },
  ] : [];
  return (
    <div className="card-stats h-[450px]">
      <h3 className="font-semibold mb-4">Status das Mensalidades</h3>
      
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={chartData}>
          margin={{ top: 30, right: 20, left: 20, bottom: 20 }}
  >
          <CartesianGrid strokeDasharray="3 3" stroke="#444444" />
          <XAxis dataKey="name" stroke="#888888" />
          <YAxis stroke="#888888" width={80} tickFormatter={value => `R$${(value*1.000)}`} />
          <Tooltip 
            formatter={(value) => [`R$ ${typeof value === 'number' ? value.toFixed(2) : value}`, 'Valor']}
            contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
          />
          <Bar dataKey="valor" name="Valor" fill="#E53935" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
