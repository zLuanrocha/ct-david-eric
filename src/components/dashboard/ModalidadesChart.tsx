import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ModalidadesChartProps {
  data?: Array<{ name: string; value: number }>;
}

const COLORS = ['#E53935', '#444444', '#222222', '#888888', '#666666', '#999999'];

export function ModalidadesChart({ data = [] }: ModalidadesChartProps) {
  return (
    <div className="card-stats h-[350px]">
      <h3 className="font-semibold mb-4">Alunos por Professor</h3>
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height="10%">
          <PieChart margin={{ bottom: 60 }}> {/* espaço reservado para a legenda */}
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius="70%" // responsivo
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value} alunos`, name]} // nome dinâmico
              contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
            />
            <Legend verticalAlign="bottom" align="center" />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-full">
          <p className="text-ctdavid-light-gray">Nenhum dado disponível</p>
        </div>
      )}
    </div>
  );
}

