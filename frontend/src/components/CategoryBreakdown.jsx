import CategoryIcon from './CategoryIcon';
import { formatMoney } from '../lib/format';

// Ranked list of this month's spending. The API returns the largest category first.
export default function CategoryBreakdown({ data }) {
  const total = data.reduce((sum, category) => sum + category.amount, 0);

  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="text-sm font-medium">Spending by category this month</h2>
      {data.length === 0 ? (
        <p className="flex h-72 items-center justify-center text-sm text-muted-foreground">No spending this month</p>
      ) : (
        <ul className="mt-6 space-y-5">
          {data.map((category) => {
            const share = (category.amount / total) * 100;
            return (
              <li key={category.category_id} className="flex items-center gap-3">
                <CategoryIcon name={category.category_name} icon={category.category_icon} />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="truncate">{category.category_name}</span>
                    <span className="tabular-nums">{formatMoney(category.amount)}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1 flex-1 rounded-full bg-muted">
                      <div className="h-full rounded-full bg-chart" style={{ width: `${share}%` }} />
                    </div>
                    <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">
                      {share < 1 ? '<1' : Math.round(share)}%
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
