import { Card, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface FaturamentoMensalChartProps {
  data: {
    mes: string;
    mensalidades: number;
    vendas: number;
  }[];
}

export function FaturamentoMensalChart({ data }: FaturamentoMensalChartProps) {
  return (
    <Card className="h-[450px]">
      <CardContent className="h-full flex flex-col pt-6"> {/* Adicionado pt-6 para padding top e flex-col */}
        {/* Título com mesmo estilo do "Status das Mensalidades" */}
        <h3 className="font-semibold mb-4 px-2">Faturamento Mensal</h3> {/* Adicionado mb-4 e px-2 para alinhar com o possível padding da esquerda */}

        <div className="flex-1"> {/* Container flexível para o gráfico */}
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 0, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="mes" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(value) => `R$${(value/1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value, name) => [
                  `R$ ${typeof value === 'number' ? value.toFixed(2) : value}`, 
                  name === 'mensalidades' ? 'Mensalidades' : 'Vendas'
                ]}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--popover))', 
                  border: '1px solid hsl(var(--border))', 
                  borderRadius: '6px',
                  color: 'hsl(var(--popover-foreground))'
                }}
              />
              <Bar dataKey="mensalidades" name="Mensalidades" fill="hsl(var(--primary))" />
              <Bar dataKey="vendas" name="Vendas" fill="hsl(var(--secondary))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
