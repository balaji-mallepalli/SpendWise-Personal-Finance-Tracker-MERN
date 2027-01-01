import { Trash2 } from 'lucide-react';
import CategoryIcon from './CategoryIcon';
import { Button } from './ui/button';
import { formatMoney } from '../lib/format';

export default function BudgetProgressBar({ budget, onDelete }) {
  const { category_icon, category_name, limit_amount, spent_amount, percentage, exceeded } = budget;
  const isWarning = percentage >= 90 && !exceeded;

  let barColor = 'bg-foreground';
  let status = `${formatMoney(limit_amount - spent_amount)} left`;
  let statusColor = 'text-muted-foreground';
  if (exceeded) {
    barColor = 'bg-destructive';
    status = spent_amount > limit_amount ? `Over by ${formatMoney(spent_amount - limit_amount)}` : 'Limit reached';
    statusColor = 'text-destructive';
  } else if (isWarning) {
    barColor = 'bg-warning';
    status = `Close to limit, ${status}`;
    statusColor = 'text-warning';
  }

  return (
    <div className="flex gap-4 px-4 py-5 sm:px-5">
      <CategoryIcon name={category_name} icon={category_icon} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="text-sm font-medium">{category_name}</span>
          <span className="text-sm tabular-nums text-muted-foreground">
            <span className="font-medium text-foreground">{formatMoney(spent_amount)}</span> of {formatMoney(limit_amount)}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`${category_name} budget used`}
          aria-valuenow={Math.min(Math.round(percentage), 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${Math.round(percentage)}% used`}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.min(percentage, 100)}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap justify-between gap-x-4 text-[13px] leading-5 tabular-nums">
          <span className="text-muted-foreground">{Math.round(percentage)}% used</span>
          <span className={statusColor}>{status}</span>
        </div>
      </div>
      {onDelete && (
        <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${category_name} budget`} onClick={onDelete}>
          <Trash2 size={16} strokeWidth={1.5} />
        </Button>
      )}
    </div>
  );
}
