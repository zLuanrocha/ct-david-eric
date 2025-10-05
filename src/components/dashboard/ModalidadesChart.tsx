import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface FaturamentoMensalChartProps {
  data: {
    mes: string;
    mensalidades: number;
    vendas: number;
  }[];
}

export function ModalidadesChart({ data }: FaturamentoMensalChartProps) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#444444" />
        <XAxis dataKey="mes" stroke="#888888" />
        <YAxis stroke="#888888" width={80} tickFormatter={value => value >= 1000 ? `R$ ${(value/1000).toFixed(0)} mil` : `R$ ${value}`} />
        <Tooltip 
          formatter={(value) => `R$ ${typeof value === 'number' ? value.toFixed(2) : value}`}
          contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '4px' }}
        />
        <Bar dataKey="mensalidades" name="Mensalidades" fill="#FFFFFF" />
        <Bar dataKey="vendas" name="Vendas da Loja" fill="#E53935" />
      </BarChart>
    </ResponsiveContainer>
  );
}
