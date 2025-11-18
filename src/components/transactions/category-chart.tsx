
"use client"

import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { formatCurrency } from "@/lib/utils";
import { expenseCategoriesConfig } from "@/lib/config";

interface CategoryChartProps {
  data: {
    name: string;
    value: number;
  }[];
}


export default function CategoryChart({ data }: CategoryChartProps) {
    if (data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No data to display.
            </div>
        )
    }

    const chartData = data.map(item => ({
        ...item,
        fill: expenseCategoriesConfig[item.name]?.color || '#64748b' // fallback color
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
          }}
        />
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  )
}
