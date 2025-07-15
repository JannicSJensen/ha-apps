import { DashboardLayoutSettings } from "@/lib/types";

interface LayoutPreviewProps {
  settings: DashboardLayoutSettings;
  className?: string;
}

export function LayoutPreview({ settings, className = "" }: LayoutPreviewProps) {
  // Generate mock cards based on grid settings
  const generateMockCards = (cols: number) => {
    const cards = [];
    const cardCount = Math.min(cols * 2, 8); // Show max 8 cards
    
    for (let i = 0; i < cardCount; i++) {
      const cardSizeClass = settings.cardSize === 'compact' ? 'h-6' : 
                           settings.cardSize === 'large' ? 'h-10' : 'h-8';
      const paddingClass = settings.cardSize === 'compact' ? 'p-0.5' : 
                          settings.cardSize === 'large' ? 'p-1.5' : 'p-1';
      
      cards.push(
        <div
          key={i}
          className={`bg-background border rounded-sm ${cardSizeClass} ${paddingClass}`}
        >
          <div className="w-full h-full bg-muted rounded-sm opacity-60 relative overflow-hidden">
            {/* Mock content lines */}
            <div className="absolute top-0.5 left-0.5 right-0.5 space-y-0.5">
              <div className="h-0.5 bg-muted-foreground/30 rounded-full w-3/4" />
              <div className="h-0.5 bg-muted-foreground/20 rounded-full w-1/2" />
              {settings.cardSize === 'large' && (
                <>
                  <div className="h-0.5 bg-muted-foreground/20 rounded-full w-2/3" />
                  <div className="h-0.5 bg-muted-foreground/10 rounded-full w-1/3" />
                </>
              )}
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
    <div className={`${className}`}>
      <div className="bg-card border rounded-lg p-3 min-h-[100px] relative">
        {/* Optional title */}
        {settings.showTitle && (
          <div className="mb-3">
            <div className="h-4 w-24 bg-muted rounded-sm opacity-80 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>
          </div>
        )}
        
        {/* Grid preview */}
        <div className={`grid ${getGridClass()} ${getGapClass()}`}>
          {generateMockCards(settings.gridCols.md)}
        </div>
        
        {/* Responsive indicators */}
        <div className="mt-3 pt-2 border-t text-xs text-muted-foreground">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1">
              <span className="text-xs">📱</span>
              <span className="font-mono text-xs">{settings.gridCols.sm}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs">📱</span>
              <span className="font-mono text-xs font-semibold text-primary">{settings.gridCols.md}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs">💻</span>
              <span className="font-mono text-xs">{settings.gridCols.lg}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs">🖥️</span>
              <span className="font-mono text-xs">{settings.gridCols.xl}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}