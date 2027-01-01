import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BudgetProgressBar from '../components/BudgetProgressBar';
import Ledger from '../components/Ledger';
import Logo from '../components/Logo';
import { Button } from '../components/ui/button';
import ThemeSwitch from '../components/ui/theme-switch';

// Sample entries shown in the preview, drawn with the same components as the real app
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const bank = { name: 'HDFC Savings' };
const upi = { name: 'GPay' };
const card = { name: 'Credit card' };
const sampleTransactions = [
  { id: 1, type: 'income', amount: 68000, description: 'Monthly salary', date: daysAgo(0), category: { name: 'Salary' }, account: bank },
  { id: 2, type: 'expense', amount: 640, description: 'Dinner with friends', date: daysAgo(0), category: { name: 'Food & Dining' }, account: upi },
  { id: 3, type: 'expense', amount: 2350, description: 'Electricity bill', date: daysAgo(1), category: { name: 'Bills & Utilities' }, account: bank },
  { id: 4, type: 'expense', amount: 4299, description: 'Running shoes', date: daysAgo(1), category: { name: 'Shopping' }, account: card },
];
const sampleBudget = { category_name: 'Shopping', limit_amount: 4500, spent_amount: 4299, percentage: 95.5, exceeded: false };

const details = [
  { title: 'All your accounts together', text: 'Add bank accounts, cash, credit cards and UPI wallets. Each balance updates when you record a transaction.' },
  { title: 'Budgets that warn you early', text: 'Set a monthly limit for a category. SpendWise flags it at 90%, and again when you go over.' },
  { title: 'Your data, ready to take out', text: 'Export your transactions as a CSV file and open it in Excel or Google Sheets.' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeSwitch />
          <Button asChild size="sm" variant={user ? 'default' : 'ghost'}>
            <Link to={user ? '/dashboard' : '/login'}>{user ? 'Open dashboard' : 'Sign in'}</Link>
          </Button>
        </div>
      </header>

      <main className="animate-enter mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid items-center gap-12 py-12 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[5fr_6fr] lg:gap-16 lg:py-16">
          <div>
            <h1 className="text-[40px] font-medium leading-[1.08] tracking-[-0.02em] sm:text-[56px]">
              A passbook for all your spending
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-7 text-muted-foreground">
              Record what you earn and spend across bank, UPI, cash and cards. Set monthly budgets and see when you are close to a limit.
            </p>
            {!user && (
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg"><Link to="/register">Create free account</Link></Button>
                <Button asChild size="lg" variant="secondary"><Link to="/login">Sign in</Link></Button>
              </div>
            )}
          </div>

          <div role="group" aria-label="Example of transactions and a budget in SpendWise" className="space-y-4">
            <Ledger transactions={sampleTransactions} />
            <div className="rounded-xl border bg-card">
              <BudgetProgressBar budget={sampleBudget} />
            </div>
          </div>
        </section>

        <section className="grid gap-8 border-t py-16 md:grid-cols-3 md:gap-12">
          {details.map(({ title, text }) => (
            <div key={title}>
              <h2 className="text-base font-medium">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
