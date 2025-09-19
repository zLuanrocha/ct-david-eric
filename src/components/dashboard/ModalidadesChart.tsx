<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Faturamento Mensal</title>
    <script src="https://cdn.jsdelivr.net/npm/react@18/umd/react.production.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/react-dom@18/umd/react-dom.production.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/recharts/umd/Recharts.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@babel/standalone/babel.min.js"></script>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body {
            font-family: 'Inter', sans-serif;
            background-color: #0f172a;
            color: #e2e8f0;
            padding: 20px;
        }
        .card {
            background-color: #1e293b;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            padding: 20px;
            height: 450px;
        }
        .card-title {
            font-weight: 600;
            font-size: 18px;
            margin-bottom: 20px;
            padding-left: 8px;
            border-left: 4px solid #3b82f6;
            height: 24px;
            display: flex;
            align-items: center;
        }
        .recharts-cartesian-grid-horizontal line, 
        .recharts-cartesian-grid-vertical line {
            stroke: #334155;
        }
    </style>
</head>
<body>
    <div class="card">
        <h3 class="card-title">Faturamento Mensal</h3>
        <div id="faturamentoChart" style="height: calc(100% - 44px);"></div>
    </div>

    <script type="text/babel">
        const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = Recharts;

        // Componente para o gráfico de Faturamento Mensal
        function FaturamentoMensalChart() {
            const data = [
                { mes: 'Jan', mensalidades: 4000, vendas: 2400 },
                { mes: 'Fev', mensalidades: 3000, vendas: 1398 },
                { mes: 'Mar', mensalidades: 2000, vendas: 9800 },
                { mes: 'Abr', mensalidades: 2780, vendas: 3908 },
                { mes: 'Mai', mensalidades: 1890, vendas: 4800 },
                { mes: 'Jun', mensalidades: 2390, vendas: 3800 },
                { mes: 'Jul', mensalidades: 3490, vendas: 4300 },
                { mes: 'Ago', mensalidades: 4000, vendas: 2400 },
                { mes: 'Set', mensalidades: 3000, vendas: 1398 },
                { mes: 'Out', mensalidades: 2000, vendas: 9800 },
                { mes: 'Nov', mensalidades: 2780, vendas: 3908 },
                { mes: 'Dez', mensalidades: 1890, vendas: 4800 },
            ];
            
            return (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis 
                            dataKey="mes" 
                            stroke="#94a3b8"
                            fontSize={12}
                        />
                        <YAxis 
                            stroke="#94a3b8"
                            fontSize={12}
                            tickFormatter={(value) => `R$${(value/1000).toFixed(0)}k`}
                        />
                        <Tooltip 
                            formatter={(value, name) => [
                                `R$ ${typeof value === 'number' ? value.toFixed(2) : value}`, 
                                name === 'mensalidades' ? 'Mensalidades' : 'Vendas'
                            ]}
                            contentStyle={{ 
                                backgroundColor: '#1e293b', 
                                border: '1px solid #334155', 
                                borderRadius: '6px',
                                color: '#e2e8f0'
                            }}
                        />
                        <Legend />
                        <Bar dataKey="mensalidades" name="Mensalidades" fill="#3b82f6" />
                        <Bar dataKey="vendas" name="Vendas" fill="#10b981" />
                    </BarChart>
                </ResponsiveContainer>
            );
        }

        // Renderizar o gráfico
        ReactDOM.render(<FaturamentoMensalChart />, document.getElementById('faturamentoChart'));
    </script>
</body>
</html>
