import { Pencil, Trash2 } from 'lucide-react';
import CategoryIcon from './CategoryIcon';
import { Button } from './ui/button';
import { formatDate, formatMoney } from '../lib/format';

const signed = (txn) => (txn.type === 'income' ? txn.amount : -txn.amount);

// Transactions grouped by day with a running total for each, like a bank passbook.
// Expects them sorted newest first, each with its category and account attached.
export default function Ledger({ transactions, onEdit, onDelete }) {
  const days = [];
  for (const txn of transactions) {
    const date = formatDate(txn.date);
    if (days.at(-1)?.date !== date) days.push({ date, entries: [] });
    days.at(-1).entries.push(txn);
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      {days.map(({ date, entries }) => (
        <section key={date} className="border-b last:border-b-0">
          <h2 className="flex justify-between gap-4 bg-muted/60 px-4 py-2 text-[13px] leading-5 text-muted-foreground sm:px-5">
            <span>{date}</span>
            <span className="tabular-nums" aria-label={`Day total ${formatMoney(entries.reduce((sum, t) => sum + signed(t), 0))}`}>
              {formatMoney(entries.reduce((sum, t) => sum + signed(t), 0))}
            </span>
          </h2>
          <ul className="divide-y">
            {entries.map((txn) => {
              const name = txn.description || txn.category?.name || 'Uncategorised';
              return (
                <li key={txn.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <div className="hidden sm:block"><CategoryIcon name={txn.category?.name} icon={txn.category?.icon} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm wrap-anywhere">{name}</p>
                    <p className="text-[13px] leading-5 text-muted-foreground">
                      {[txn.category?.name, txn.account?.name].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  <span className={`text-sm font-medium tabular-nums ${txn.type === 'income' ? 'text-income' : ''}`}>
                    {txn.type === 'income' && '+'}{formatMoney(signed(txn))}
                  </span>
                  {onEdit && (
                    <div className="-mr-2 flex">
                      <Button type="button" variant="ghost" size="icon" aria-label={`Edit ${name}`} onClick={() => onEdit(txn)}>
                        <Pencil size={16} strokeWidth={1.5} />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${name}`} onClick={() => onDelete(txn.id)}>
                        <Trash2 size={16} strokeWidth={1.5} />
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
