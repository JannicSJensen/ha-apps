import { DashboardLayoutSettings } from "@/lib/types";

interface LayoutPreviewProps {
  settings: DashboardLayoutSettings;
  // Generate mock ca
 

      const cardSizeClass = settings.cardSize === 'compact' ? 'h-6' : 
  // Generate mock cards based on grid settings
  const generateMockCards = (cols: number) => {
    const cards = [];
    const cardCount = Math.min(cols * 2, 8); // Show max 8 cards
    
    for (let i = 0; i < cardCount; i++) {
      const cardSizeClass = settings.cardSize === 'compact' ? 'h-6' : 
                           settings.cardSize === 'large' ? 'h-10' : 'h-8';
                  <div className="h-0.5 bg-muted-foreground/10 rounded-
              )}
      
      );
    
  };
  // Get grid columns class for the preview
    // Fo
    switch (cols) {
      case 2: return 'grid-cols-2';
      case 4: return 'grid-cols-4';
      case 6: return 'grid-cols-6';
    }

  const getGapClas
      case 'small': return 'gap-0.5';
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













































