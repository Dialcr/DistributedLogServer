import { useState } from "react";
import { Calendar } from "lucide-react";

import { cn } from "@/lib/utils";

interface DateRangePickerProps {
  from?: string;
  to?: string;
  onChange: (from: string | undefined, to: string | undefined) => void;
  className?: string;
}

export function DateRangePicker({ from, to, onChange, className }: DateRangePickerProps) {
  const [localFrom, setLocalFrom] = useState(from ?? "");
  const [localTo, setLocalTo] = useState(to ?? "");

  const handleChange = (type: "from" | "to", value: string) => {
    if (type === "from") {
      setLocalFrom(value);
      onChange(value || undefined, localTo || undefined);
    } else {
      setLocalTo(value);
      onChange(localFrom || undefined, value || undefined);
    }
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <Calendar className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          type="date"
          value={localFrom}
          onChange={(e) => handleChange("from", e.target.value)}
          className="h-9 rounded-lg border border-zinc-800 bg-zinc-900 pl-8 pr-3 text-xs text-zinc-300 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 [color-scheme:dark]"
        />
      </div>
      <span className="text-xs text-zinc-600">to</span>
      <div className="relative">
        <Calendar className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          type="date"
          value={localTo}
          onChange={(e) => handleChange("to", e.target.value)}
          className="h-9 rounded-lg border border-zinc-800 bg-zinc-900 pl-8 pr-3 text-xs text-zinc-300 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 [color-scheme:dark]"
        />
      </div>
      {(localFrom || localTo) && (
        <button
          onClick={() => {
            setLocalFrom("");
            setLocalTo("");
            onChange(undefined, undefined);
          }}
          className="text-xs text-zinc-500 hover:text-zinc-300"
        >
          Clear
        </button>
      )}
    </div>
  );
}
