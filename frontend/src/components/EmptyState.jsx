export default function EmptyState({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-16 text-center">
      <p className="text-sm text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}
