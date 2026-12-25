import { cn } from "@/lib/utils";

/** Shared page header used across app and admin views. */
export function PageHeader({
  title,
  description,
  aside,
  className,
}: {
  title: string;
  description?: string;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("rise flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="flex flex-col gap-1.5">
        <h1 className="display h1">{title}</h1>
        {description && <p className="max-w-[600px] text-muted">{description}</p>}
      </div>
      {aside}
    </header>
  );
}
