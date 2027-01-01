import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, ChartPie, LayoutDashboard, LogOut, Menu, Settings, Wallet, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import Logo from './Logo';
import { Button } from './ui/button';
import ThemeSwitch from './ui/theme-switch';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { path: '/budgets', label: 'Budgets', icon: ChartPie },
  { path: '/accounts', label: 'Accounts', icon: Wallet },
];

const linkClass = ({ isActive }) =>
  cn(
    'flex h-9 items-center gap-2 rounded-lg px-3 text-sm transition-colors duration-150',
    isActive ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'
  );

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = (items) => items.map((item) => (
    <li key={item.path}>
      <NavLink to={item.path} className={linkClass}>
        <item.icon size={16} strokeWidth={1.5} aria-hidden="true" />
        {item.label}
      </NavLink>
    </li>
  ));

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <nav aria-label="Main" className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-4">
          <Logo to="/dashboard" />
          <ul className="hidden gap-1 md:flex">{links(navItems)}</ul>

          <div className="flex items-center gap-1">
            <ThemeSwitch />
            <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex">
              <NavLink to="/settings" aria-label="Settings" title={`Settings for ${user?.name}`}>
                <Settings size={18} strokeWidth={1.5} />
              </NavLink>
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label="Log out" title="Log out" onClick={handleLogout} className="hidden md:inline-flex">
              <LogOut size={18} strokeWidth={1.5} />
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className="md:hidden">
              {isOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </Button>
          </div>
        </div>

        {isOpen && (
          <div className="border-t py-3 md:hidden">
            <ul className="space-y-1">{links([...navItems, { path: '/settings', label: 'Settings', icon: Settings }])}</ul>
            <div className="mt-3 flex items-center justify-between gap-4 border-t pl-3 pt-3">
              <div className="min-w-0 text-sm">
                <p className="truncate">{user?.name}</p>
                <p className="truncate text-[13px] text-muted-foreground">{user?.email}</p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={handleLogout}>Log out</Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
