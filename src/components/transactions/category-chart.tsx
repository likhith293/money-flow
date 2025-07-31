"use client"

import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { formatCurrency } from "@/lib/utils";

interface CategoryChartProps {
  data: {
    name: string;
    value: number;
  }[];
}

const COLORS = ['#008080', '#64748b', '#0ea5e9', '#f97316', '#8b5cf6', '#ec4899'];

export default function CategoryChart({ data }: CategoryChartProps) {
    if (data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                No data to display.
            </div>
        )
    }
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
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
          nameKey="name"
          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  )
}
