import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface FaturamentoMensalChartProps {
  data: {
    mes: string;
    mensalidades: number;
    vendas: number;
  }[];
  chartHeightPercent?: string | number; // permite definir o % de altura do gráfico
}

export function ModalidadesChart({ data, chartHeightPercent = "85%" }: FaturamentoMensalChartProps) {
  return (
    <Card className="h-[450px]">
      <CardHeader>
        <CardTitle>Faturamento Mensal</CardTitle>
      </CardHeader>
      <CardContent className="h-full">
        <ResponsiveContainer width="100%" height={chartHeightPercent}>
          <BarChart 
            data={data} 
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            
            <XAxis 
              dataKey="mes" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            
            <YAxis 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
            />
            
            <Tooltip 
              formatter={(value, name) => [
                `R$ ${typeof value === "number" ? value.toFixed(2) : value}`, 
                name === "mensalidades" ? "Mensalidades" : "Vendas"
              ]}
              contentStyle={{ 
                backgroundColor: "hsl(var(--popover))", 
                border: "1px solid hsl(var(--border))", 
                borderRadius: "6px",
                color: "hsl(var(--popover-foreground))"
              }}
            />
            
            <Bar dataKey="mensalidades" name="Mensalidades" fill="#ffffff" />
            <Bar dataKey="vendas" name="Vendas" fill="hsl(var(--secondary))" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
