import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Type, 
  Palette, 
  Copy, 
  Move, 
  Trash2, 
  Search,
  Grid3x3,
  LayoutGrid,
  Columns,
  Eye,
  EyeOff
} from "@phosphor-icons/react";
import { CardConfig } from "@/lib/types";
import { useKV } from '@github/spark/hooks';

interface CardQuickActionsProps {
  cards: CardConfig[];
  sectionId: string;
  onCardUpdate: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onCardDelete: (cardId: string) => void;
  onCardReorder: (cards: CardConfig[]) => void;
}

export function CardQuickActions({
  cards,
  sectionId,
  onCardUpdate,
  onCardDelete,
  onCardReorder
}: CardQuickActionsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  
  const filteredCards = cards.filter(card => 
    card.customTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.entityId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBulkTitleUpdate = (style: string) => {
    selectedCards.forEach(cardId => {
      const card = cards.find(c => c.id === cardId);
      if (card) {
        onCardUpdate(cardId, card.cardType, card.customTitle, {
          ...card.customProps,
          titleStyle: style
        });
      }
    });
    setSelectedCards([]);
  };

  const handleBulkColorUpdate = (color: string) => {
    selectedCards.forEach(cardId => {
      const card = cards.find(c => c.id === cardId);
      if (card) {
        onCardUpdate(cardId, card.cardType, card.customTitle, {
          ...card.customProps,
          cardColor: color
        });
      }
    });
    setSelectedCards([]);
  };

  const handleBulkDelete = () => {
    selectedCards.forEach(cardId => {
      onCardDelete(cardId);
    });
    setSelectedCards([]);
  };

  const handleSelectAll = () => {
    if (selectedCards.length === filteredCards.length) {
      setSelectedCards([]);
    } else {
      setSelectedCards(filteredCards.map(card => card.id));
    }
  };

  const handleCardSelect = (cardId: string) => {
    if (selectedCards.includes(cardId)) {
      setSelectedCards(selectedCards.filter(id => id !== cardId));
    } else {
      setSelectedCards([...selectedCards, cardId]);
    }
  };

  const sortAlphabetically = () => {
    const sorted = [...cards].sort((a, b) => {
      const nameA = a.customTitle || a.entityId;
      const nameB = b.customTitle || b.entityId;
      return nameA.localeCompare(nameB);
    });
    
    // Update positions
    const reordered = sorted.map((card, index) => ({
      ...card,
      position: index
    }));
    
    onCardReorder(reordered);
  };

  const groupByType = () => {
    const grouped = [...cards].sort((a, b) => {
      if (a.cardType === b.cardType) {
        const nameA = a.customTitle || a.entityId;
        const nameB = b.customTitle || b.entityId;
        return nameA.localeCompare(nameB);
      }
      return a.cardType.localeCompare(b.cardType);
    });
    
    // Update positions
    const reordered = grouped.map((card, index) => ({
      ...card,
      position: index
    }));
    
    onCardReorder(reordered);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Grid3x3 className="h-5 w-5" />
            Card Quick Actions
          </CardTitle>
          <Badge variant="secondary">
            {cards.length} card{cards.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="manage" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="manage">Manage</TabsTrigger>
            <TabsTrigger value="style">Style</TabsTrigger>
            <TabsTrigger value="organize">Organize</TabsTrigger>
          </TabsList>

          <TabsContent value="manage" className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search cards..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={filteredCards.length === 0}
              >
                {selectedCards.length === filteredCards.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>

            <ScrollArea className="h-48">
              <div className="space-y-2">
                {filteredCards.map(card => (
                  <div
                    key={card.id}
                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                      selectedCards.includes(card.id) 
                        ? 'bg-primary/10 border-primary/20' 
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => handleCardSelect(card.id)}
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm">
                        {card.customTitle || card.entityId}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {card.cardType} • {card.entityId}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {card.cardType}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {selectedCards.length > 0 && (
              <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">
                  {selectedCards.length} selected
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                  className="ml-auto"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="style" className="space-y-4">
            {selectedCards.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Select cards to apply bulk styling
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Type className="h-4 w-4" />
                  <Label className="text-sm font-medium">Title Style</Label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkTitleUpdate('default')}
                  >
                    Default
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkTitleUpdate('centered')}
                  >
                    Centered
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkTitleUpdate('bold')}
                  >
                    Bold
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkTitleUpdate('uppercase')}
                  >
                    Uppercase
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  <Label className="text-sm font-medium">Card Color</Label>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkColorUpdate('default')}
                  >
                    Default
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkColorUpdate('primary')}
                  >
                    Primary
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkColorUpdate('secondary')}
                  >
                    Secondary
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkColorUpdate('accent')}
                  >
                    Accent
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkColorUpdate('muted')}
                  >
                    Muted
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkColorUpdate('destructive')}
                  >
                    Warning
                  </Button>
                </div>

                <div className="text-xs text-muted-foreground">
                  Changes will be applied to {selectedCards.length} selected card{selectedCards.length !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="organize" className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Sort Cards</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={sortAlphabetically}
                  className="flex items-center gap-2"
                >
                  <Type className="h-4 w-4" />
                  Alphabetical
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={groupByType}
                  className="flex items-center gap-2"
                >
                  <LayoutGrid className="h-4 w-4" />
                  By Type
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Card Order</Label>
              <div className="text-sm text-muted-foreground">
                Drag cards directly in the dashboard to reorder them, or use the sort options above for quick organization.
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}