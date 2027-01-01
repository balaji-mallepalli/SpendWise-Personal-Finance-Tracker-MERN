import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { fillMissingDays } from '../lib/date';
import { formatMoney, formatWholeMoney } from '../lib/format';

// The API groups by UTC day, so label the days in UTC too
const dayLabel = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-[13px] shadow-sm">
      <p className="text-muted-foreground">{dayLabel(label)}</p>
      <p className="mt-0.5 font-medium tabular-nums">{formatMoney(payload[0].value)}</p>
    </div>
  );
};

export default function SpendingChart({ data }) {
  const axis = { fontSize: 12, fill: 'var(--muted-foreground)' };

  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="text-sm font-medium">Daily spending, last 30 days</h2>
      {data.length === 0 ? (
        <p className="flex h-72 items-center justify-center text-sm text-muted-foreground">No spending in the last 30 days</p>
      ) : (
        <div className="mt-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fillMissingDays(data)} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" tick={axis} tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} tickFormatter={dayLabel} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={64} tickFormatter={formatWholeMoney} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--muted)' }} />
              <Bar dataKey="amount" fill="var(--chart)" activeBar={{ fill: 'var(--foreground)' }} radius={[3, 3, 0, 0]} maxBarSize={20} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
