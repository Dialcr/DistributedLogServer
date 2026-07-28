import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingOverlayProps {
  className?: string;
  text?: string;
}

export function LoadingOverlay({ className, text }: LoadingOverlayProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-12",
        className
      )}
    >
      <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      {text && <p className="text-sm text-zinc-400">{text}</p>}
    </div>
  );
}
