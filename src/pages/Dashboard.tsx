import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface ModalidadesChartProps {
  data?: Array<{ name: string; value: number }>;
}

const COLORS = ['#E53935', '#444444', '#222222', '#888888', '#666666', '#999999'];

export function ModalidadesChart({ data = [] }: ModalidadesChartProps) {
  return (
    <div className="card-stats h-[350px] flex flex-col">
      <h3 className="font-semibold mb-4">Alunos por Professor</h3>
      {data.length > 0 ? (
        <>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius="70%"
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} alunos`, name]}
                  contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* ✅ Legenda customizada sempre dentro do card */}
          <div className="flex justify-center mt-2 flex-wrap">
            {data.map((entry, index) => (
              <div key={index} className="flex items-center mx-2 text-sm">
                <div
                  style={{ width: 12, height: 12, backgroundColor: COLORS[index % COLORS.length] }}
                  className="rounded-sm"
                />
                <span className="ml-2">{entry.name}</span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-full">
          <p className="text-ctdavid-light-gray">Nenhum dado disponível</p>
        </div>
      )}
    </div>
  );
}
