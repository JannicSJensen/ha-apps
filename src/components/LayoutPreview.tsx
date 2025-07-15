import { DashboardLayoutSettings } from "@/lib/types";

interface LayoutPreviewProps {
  settings: DashboardLayoutSettings;
}

export function LayoutPreview({ settings }: LayoutPreviewProps) {
  // Generate mock cards based on grid settings
  const generateMockCards = (cols: number) => {
    const cards = [];
    const cardCount = Math.min(cols * 2, 8); // Show max 8 cards
    
    const cardSizeClass = settings.cardSize === 'compact' ? 'h-6' : 
                         settings.cardSize === 'large' ? 'h-10' : 'h-8';
    
    for (let i = 0; i < cardCount; i++) {
      cards.push(
        <div key={i} className={`bg-card border rounded-sm ${cardSizeClass} p-1`}>
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-primary/20 rounded-full" />
              <div className="h-0.5 bg-muted-foreground/30 rounded-full w-8" />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="h-0.5 bg-muted-foreground/20 rounded-full w-4" />
              <div className="h-0.5 bg-muted-foreground/10 rounded-full w-3" />
            </div>
          </div>
        </div>
      );
    }
    
    return cards;
  };

  // Get grid columns class for the preview
  const getGridClass = () => {
    // For preview, we'll use medium size as the default representation
    const cols = settings.gridCols.md;
    switch (cols) {
      case 1: return 'grid-cols-1';
      case 2: return 'grid-cols-2';
      case 3: return 'grid-cols-3';
      case 4: return 'grid-cols-4';
      case 5: return 'grid-cols-5';
      case 6: return 'grid-cols-6';
      default: return 'grid-cols-2';
    }
  };

  // Get gap class
  const getGapClass = () => {
    switch (settings.gapSize) {
      case 'small': return 'gap-0.5';
      case 'large': return 'gap-2';
      default: return 'gap-1';
    }
  };

  return (
    <div className="w-full h-24 bg-background border rounded-lg p-2 overflow-hidden">
      <div className={`grid ${getGridClass()} ${getGapClass()} h-full`}>
        {generateMockCards(settings.gridCols.md)}
      </div>
    </div>
  );
}