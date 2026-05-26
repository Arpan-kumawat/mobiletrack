import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  icon: LucideIcon;
  className?: string;
  delay?: string;
  accent?: "blue" | "green" | "violet" | "amber";
}

const accentMap = {
  blue: "from-blue-500/20 to-primary/5 text-blue-600 dark:text-blue-400",
  green: "from-emerald-500/20 to-green-500/5 text-emerald-600 dark:text-emerald-400",
  violet: "from-violet-500/20 to-purple-500/5 text-violet-600 dark:text-violet-400",
  amber: "from-amber-500/20 to-orange-500/5 text-amber-600 dark:text-amber-400",
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  className,
  delay = "0ms",
  accent = "blue",
}: StatCardProps) {
  return (
    <div
      className={cn(
        "group glass-card rounded-2xl p-5 page-enter",
        className
      )}
      style={{ animationDelay: delay }}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <div className="text-sm text-muted-foreground">{subtitle}</div>
          )}
        </div>
        <div
          className={cn(
            "stat-icon-wrap bg-gradient-to-br",
            accentMap[accent]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
