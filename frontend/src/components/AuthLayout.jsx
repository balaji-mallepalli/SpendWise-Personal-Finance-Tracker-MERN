import Logo from './Logo';
import ThemeSwitch from './ui/theme-switch';

// Shared frame for the sign-in and sign-up pages
export default function AuthLayout({ title, description, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <ThemeSwitch />
      </header>
      <main className="animate-enter mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 pb-24 pt-8">
        <h1 className="text-[28px] font-medium leading-9">{title}</h1>
        <p className="mb-8 mt-2 text-sm text-muted-foreground">{description}</p>
        {children}
      </main>
    </div>
  );
}
