import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DashboardLayoutSettings, defaultLayoutSettings } from "@/lib/types";

interface CardGridProps {
  children: ReactNode;
  layout?: DashboardLayoutSettings;
}

export function CardGrid({ children, layout = defaultLayoutSettings }: CardGridProps) {
  // Map the layout settings to actual Tailwind classes
  const gridColsClasses = {
    sm: `grid-cols-${layout.gridCols.sm}`,
    md: `md:grid-cols-${layout.gridCols.md}`,
    lg: `lg:grid-cols-${layout.gridCols.lg}`,
    xl: `xl:grid-cols-${layout.gridCols.xl}`
  };

  const gapSizeClasses = {
    'small': 'gap-2',
    'medium': 'gap-4',
    'large': 'gap-6'
  };

  const cardSizeClass = layout.cardSize === 'compact' ? 'card-compact' : 
                        layout.cardSize === 'large' ? 'card-large' : '';

  return (
    <div className={cn(
      "grid", 
      gridColsClasses.sm,
      gridColsClasses.md,
      gridColsClasses.lg,
      gridColsClasses.xl,
      gapSizeClasses[layout.gapSize],
      cardSizeClass
    )}>
      {children}
    </div>
  );
}