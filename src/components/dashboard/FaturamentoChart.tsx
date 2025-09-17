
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
    <div className="card-stats h-[300px]">
      <h3 className="font-semibold mb-4">Status das Mensalidades</h3>
      
      <ResponsiveContainer width="100%" height="120%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444444" />
          <XAxis dataKey="name" stroke="#888888" />
          <YAxis stroke="#888888" tickFormatter={value => `R$ ${(value*1000)}k`} />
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
