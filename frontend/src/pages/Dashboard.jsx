import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import CategoryBreakdown from '../components/CategoryBreakdown';
import Page from '../components/Page';
import SpendingChart from '../components/SpendingChart';
import SummaryCard from '../components/SummaryCard';
import { getDashboardSummary, getSpendingByCategory, getSpendingOverTime } from '../services/dashboardService';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all([getDashboardSummary(), getSpendingByCategory(), getSpendingOverTime()])
      .then(([summary, categories, days]) =>
        setData({ summary: summary.data, categories: categories.data, days: days.data })
      )
      .catch((err) => {
        console.error('Failed to load dashboard data', err);
        setFailed(true);
      });
  }, []);

  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const alerts = data?.summary.active_alerts;

  return (
    <Page title={month} description="Your income and spending this month">
      {failed && <AlertBanner message="Could not load your dashboard. Refresh the page to try again." type="danger" />}
      {!data && !failed && <p className="text-sm text-muted-foreground">Loading</p>}
      {data && (
        <>
          {alerts > 0 && (
            <AlertBanner message={alerts === 1 ? '1 budget is close to or over its limit' : `${alerts} budgets are close to or over their limits`}>
              <Link to="/budgets" className="shrink-0 font-medium underline underline-offset-4">View budgets</Link>
            </AlertBanner>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryCard title="Income" value={data.summary.total_income} type="income" />
            <SummaryCard title="Expenses" value={data.summary.total_expense} />
            <SummaryCard title="Net balance" value={data.summary.net_balance} />
          </div>
          <div className="mt-4 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
            <SpendingChart data={data.days} />
            <CategoryBreakdown data={data.categories} />
          </div>
        </>
      )}
    </Page>
  );
}
