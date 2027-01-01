import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function Logo({ to = '/' }) {
  const { resolvedTheme } = useTheme();
  return (
    <Link to={to} className="flex items-center gap-2 text-base font-semibold">
      <img
        src={resolvedTheme === 'dark' ? '/logo-dark.png' : '/logo-light.png'}
        alt=""
        className="dark-invert size-7"
      />
      SpendWise
    </Link>
  );
}
