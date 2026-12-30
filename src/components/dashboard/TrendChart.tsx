import { Card, CardHeader } from '@/components/common/Card';
import { DashboardEmptyMessage } from '@/components/dashboard/DashboardEmptyMessage';
import { colorTokens } from '@/constants/tokens';
import type { ChartPoint } from '@/types/dashboard';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface TrendChartProps {
  title: string;
  data: ChartPoint[];
  emptyMessage?: string;
}

export function TrendChart({ title, data, emptyMessage = 'No data to show for this period.' }: TrendChartProps) {
  if (!data.length) {
    return (
      <Card>
        <CardHeader title={title} />
        <DashboardEmptyMessage>{emptyMessage}</DashboardEmptyMessage>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title={title} />
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-border)" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: 'var(--color-muted)', fontSize: 12 }} axisLine={false} />
            <YAxis
              tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
              axisLine={false}
              tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 12,
              }}
              labelStyle={{ color: 'var(--color-text)' }}
              formatter={(value) => [
                typeof value === 'number' ? value.toLocaleString('en-IN') : String(value ?? ''),
                'Amount',
              ]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={colorTokens.primary}
              strokeWidth={3}
              dot={{ r: 4, fill: colorTokens.primary, strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
