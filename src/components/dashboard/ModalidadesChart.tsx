import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface ModalidadesChartProps {
  data: {
    name: string;
    alunos: number;
    color: string;
  }[];
}

export function ModalidadesChart({ data }: ModalidadesChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Alunos por Professor</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              dataKey="alunos"
              nameKey="name"
              outerRadius={80}
              label={({ name, percent }) =>
                `${name}: ${(percent * 100).toFixed(0)}%`
              }
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            {/* Legend removida */}
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
