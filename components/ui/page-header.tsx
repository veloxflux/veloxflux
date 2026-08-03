export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-8">
      <div className="min-w-0">
        <h1 className="font-display font-bold text-2xl text-ink tracking-tight break-words">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-inkdim mt-1 break-words">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
