"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TagBadgeProps {
  name: string;
  color?: string | null;
  className?: string;
}

export function TagBadge({ name, color, className }: TagBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn("text-xs", className)}
      style={color ? { backgroundColor: color + "20", color: color, borderColor: color + "40" } : undefined}
    >
      {name}
    </Badge>
  );
}
