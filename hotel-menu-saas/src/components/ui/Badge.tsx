/**
 * @file components/ui/Badge.tsx
 * @description Dietary & allergen tag badge used on menu cards.
 *              Each tag gets its own colour via tagColours map from utils.
 */

import { cn, tagColours } from "@/lib/utils";
import { DietaryTag } from "@/types";

interface BadgeProps {
  tag: DietaryTag;
  className?: string;
}

export function Badge({ tag, className }: BadgeProps) {
  const colourClass = tagColours[tag] ?? "bg-gray-50 text-gray-600 border-gray-200";

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 text-[10px] font-body font-medium",
        "border rounded-full tracking-wide whitespace-nowrap",
        colourClass,
        className
      )}
    >
      {tag}
    </span>
  );
}
