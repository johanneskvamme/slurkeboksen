import { X } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ChipProps extends BadgeProps {
  onRemove?: () => void;
  onClick?: () => void;
}

export function Chip({
  children,
  className,
  onRemove,
  onClick,
  ...props
}: ChipProps) {
  const paddingRight = onRemove ? "pr-1" : "pr-4";
  return (
    <Badge
      className={cn(" flex items-center gap-1 w-fit", paddingRight, className)}
      {...props}
      onClick={onClick}
    >
      <span>{children}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1 rounded-full p-0.5 hover:bg-background/20 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
        >
          <X className="size-3" />
          <span className="sr-only">Remove</span>
        </button>
      )}
    </Badge>
  );
}
