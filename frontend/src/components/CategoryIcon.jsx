import {
  Banknote, Car, Clapperboard, GraduationCap, HeartPulse, Laptop, Package,
  ReceiptText, ShoppingBag, Tag, Utensils,
} from 'lucide-react';

const builtInIcons = {
  'Food & Dining': Utensils,
  Transportation: Car,
  Shopping: ShoppingBag,
  Entertainment: Clapperboard,
  'Bills & Utilities': ReceiptText,
  Health: HeartPulse,
  Education: GraduationCap,
  Salary: Banknote,
  Freelance: Laptop,
  Other: Package,
};

// Built-in categories get a line icon. Custom ones keep the symbol the user chose.
export default function CategoryIcon({ name, icon }) {
  const Icon = builtInIcons[name] || (!icon || icon === '📁' ? Tag : null);
  return (
    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
      {Icon ? <Icon size={18} strokeWidth={1.5} /> : icon}
    </span>
  );
}
