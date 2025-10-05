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
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={chartData} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#444444" />
        <XAxis dataKey="name" stroke="#888888" />
        <YAxis stroke="#888888" width={80} tickFormatter={value => value >= 1000 ? `R$ ${(value/1000).toFixed(0)} mil` : `R$ ${value}`} />
        <Tooltip 
          formatter={(value) => [`R$ ${typeof value === 'number' ? value.toFixed(2) : value}`, 'Valor']}
          contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
        />
        <Bar dataKey="valor" name="Valor" fill="#E53935" />
      </BarChart>
    </ResponsiveContainer>
  );
}