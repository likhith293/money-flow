
"use client"

import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { formatCurrency } from "@/lib/utils";
import { expenseCategoriesConfig, incomeCategoriesConfig } from "@/lib/config";

interface CategoryChartProps {
  data: {
    name: string;
    value: number;
  }[];
  type?: 'income' | 'expense';
}


export default function CategoryChart({ data, type = 'expense' }: CategoryChartProps) {
    if (data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No data to display.
            </div>
        )
    }

    const config = type === 'expense' ? expenseCategoriesConfig : incomeCategoriesConfig;

    const chartData = data.map(item => ({
        ...item,
        fill: config[item.name]?.color || '#64748b' // fallback color
    }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Tooltip
            contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
            }}
            formatter={(value) => [formatCurrency(value as number), "Amount"]}
        />
        <Legend
          iconType="circle"
          wrapperStyle={{
            paddingTop: '20px',
            fontSize: '12px'
          }}
          verticalAlign="bottom"
          align="center"
          layout="horizontal"
          formatter={(value, entry) => {
             const { color } = entry;
             const configEntry = Object.values(config).find(c => c.color === color);
             return <span style={{ color: 'hsl(var(--foreground))' }}>{configEntry?.icon} {value}</span>;
          }}
        />
        <Pie
          data={chartData}
          cx="50%"
          cy="45%"
          labelLine={false}
          outerRadius={100}
          innerRadius={60}
          paddingAngle={2}
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} className="focus:outline-none" />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  )
}
