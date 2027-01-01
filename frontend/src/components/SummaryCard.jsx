import { formatMoney } from '../lib/format';

export default function SummaryCard({ title, value, type }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className={`mt-2 text-[28px] font-medium leading-9 tabular-nums ${type === 'income' ? 'text-income' : ''}`}>
        {formatMoney(value)}
      </p>
    </div>
  );
}
