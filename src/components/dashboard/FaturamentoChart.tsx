
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Jan', mensalidades: 12000, loja: 3000 },
  { name: 'Fev', mensalidades: 13500, loja: 2800 },
  { name: 'Mar', mensalidades: 14200, loja: 3200 },
  { name: 'Abr', mensalidades: 15000, loja: 4000 },
  { name: 'Mai', mensalidades: 14800, loja: 3600 },
  { name: 'Jun', mensalidades: 15200, loja: 4200 },
];

export function FaturamentoChart() {
  return (
    <div className="card-stats h-[300px]">
      <h3 className="font-semibold mb-4">Faturamento Mensal</h3>
      
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#444444" />
          <XAxis dataKey="name" stroke="#888888" />
          <YAxis stroke="#888888" tickFormatter={value => `R$ ${(value/1000)}k`} />
          <Tooltip 
            formatter={(value) => [`R$ ${typeof value === 'number' ? value.toFixed(2) : value}`, 'Valor']}
            contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
          />
          <Legend />
          <Bar dataKey="mensalidades" name="Mensalidades" fill="#E53935" />
          <Bar dataKey="loja" name="Vendas Loja" fill="#444444" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
