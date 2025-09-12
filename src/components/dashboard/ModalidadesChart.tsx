
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const data = [
  { name: 'Muay Thai', value: 42 },
  { name: 'Jiu-Jitsu', value: 35 },
  { name: 'Boxe', value: 20 },
  { name: 'MMA', value: 15 },
];

const COLORS = ['#E53935', '#444444', '#222222', '#888888'];

export function ModalidadesChart() {
  return (
    <div className="card-stats h-[300px]">
      <h3 className="font-semibold mb-4">Alunos por Modalidade</h3>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => [`${value} alunos`, 'Quantidade']}
            contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
