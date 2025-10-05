import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface VendasLojaChartProps {
  data: {
    name: string;
    value: number;
    color: string;
  }[];
}

export function VendasLojaChart({ data }: VendasLojaChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[250px] text-ctdavid-light-gray">
        Nenhuma venda registrada
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie 
          data={data} 
          dataKey="value" 
          nameKey="name" 
          cx="50%" 
          cy="50%" 
          outerRadius={80}
          label={(entry) => `${entry.name}: R$ ${entry.value.toFixed(2)}`}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip 
          formatter={(value) => `R$ ${typeof value === 'number' ? value.toFixed(2) : value}`}
          contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
