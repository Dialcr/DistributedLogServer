import { cn } from "@/lib/utils";
import type { LogLevel } from "@/types/api";

const levelConfig: Record<LogLevel, { bg: string; text: string; dot: string }> = {
  Trace: { bg: "bg-zinc-800", text: "text-zinc-400", dot: "bg-zinc-500" },
  Debug: { bg: "bg-zinc-800", text: "text-zinc-300", dot: "bg-zinc-400" },
  Information: { bg: "bg-blue-950", text: "text-blue-400", dot: "bg-blue-500" },
  Warning: { bg: "bg-yellow-950", text: "text-yellow-400", dot: "bg-yellow-500" },
  Error: { bg: "bg-red-950", text: "text-red-400", dot: "bg-red-500" },
  Critical: { bg: "bg-red-950", text: "text-red-300", dot: "bg-red-400 animate-pulse" },
};

interface LogLevelBadgeProps {
  level: LogLevel;
  className?: string;
}

export function LogLevelBadge({ level, className }: LogLevelBadgeProps) {
  const config = levelConfig[level] ?? levelConfig.Information;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium",
        config.bg,
        config.text,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dot)} />
      {level}
    </span>
  );
}
