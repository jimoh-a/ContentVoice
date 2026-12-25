import { cn } from "@/lib/utils";

/** Reusable empty-state card used in lists, voice grids, and plans. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("card empty-out p-8", className)}>
      <b>{title}</b>
      {description && <span className="text-muted">{description}</span>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
