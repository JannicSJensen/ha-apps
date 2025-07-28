# Enhanced Entity Browser System

## Overview
The Entity Browser has been significantly enhanced to provide a more user-friendly and intelligent entity selection experience throughout the Home Assistant Dashboard application.

## Key Enhancements

### 1. Smart Tabs System
- **Browse**: Traditional entity browsing with advanced filtering
- **Recent**: Quick access to recently selected entities
- **Favorites**: Star system for marking frequently used entities
- **Recommended**: Context-aware entity suggestions based on card type

### 2. Card Type Compatibility
- Visual compatibility indicators (✅ High, ⚠️ Medium, ❌ Low)
- Intelligent recommendations based on entity domain vs card type
- Tooltip explanations for compatibility ratings

### 3. Enhanced Visual Features
- **Grid and List Views**: Toggle between compact grid and detailed list
- **Entity Icons**: Domain-specific emoji icons for quick recognition
- **State Indicators**: Color-coded badges showing current entity states
- **Favorite System**: Star icons with hover animations
- **Smart Sorting**: Selected entity first, then alphabetical by friendly name

### 4. Persistent User Preferences
- Recent selections history (last 10 entities)
- Favorite entities list
- Automatically saved across sessions using useKV

### 5. Improved Search & Filtering
- Search by entity ID, friendly name, or current state
- Domain-based filtering with entity counts
- Real-time filtering without delays
- Clear filters option when no results found

### 6. Integration Points

#### Card Editor
- Enhanced entity selection with card-type specific recommendations
- Visual compatibility guide
- Real-time preview updates

#### Editable Dashboard
- Template-based card creation with entity browsing
- Smart entity suggestions based on selected card template
- Dual input mode (manual entry + browsing)

#### Device Management
- Replaced simple HADeviceSelector with full EntityBrowser
- Section-specific device addition
- Better user experience for managing devices across dashboard sections

## Technical Implementation

### Component Props
```typescript
interface EntityBrowserProps {
  onSelect: (entityId: string) => void;
  triggerButton: React.ReactNode;
  selectedEntityId?: string;
  title?: string;
  recommendedDomains?: string[];
  cardType?: string; // New: enables compatibility checking
}
```

### Key Features
- **Compatibility Analysis**: Matches entity domains to card types
- **State Management**: Uses useKV for persistent storage
- **Performance**: Efficient filtering and sorting algorithms
- **Accessibility**: Proper keyboard navigation and ARIA labels
- **Error Handling**: Graceful fallbacks for missing entities

### Card Type Mapping
```typescript
const compatibilityMap: Record<string, string[]> = {
  'light': ['light', 'switch'],
  'climate': ['climate'],
  'security': ['lock', 'alarm_control_panel', 'binary_sensor'],
  'sensor': ['sensor', 'binary_sensor'],
  'media': ['media_player'],
  'camera': ['camera'],
  'alarm': ['alarm_control_panel'],
  'cover': ['cover'],
  'vacuum': ['vacuum'],
  'weather': ['weather', 'sensor']
};
```

## User Experience Improvements

### Before
- Basic entity list with minimal filtering
- No context awareness
- No persistence of user preferences
- Limited search capabilities

### After
- Intelligent, context-aware entity selection
- Persistent user preferences and history
- Visual compatibility guidance
- Multiple view modes and advanced search
- Favorite entities for quick access
- Recent selections for workflow efficiency

## Usage Examples

### In Card Editor
```tsx
<EntityBrowser
  onSelect={setSelectedEntityId}
  selectedEntityId={selectedEntityId}
  title="Browse Home Assistant Entities"
  cardType={selectedCardType} // Enables smart recommendations
  triggerButton={<Button>Browse</Button>}
/>
```

### In Device Management
```tsx
<EntityBrowser
  onSelect={(entityId) => addEntity(section.id, entityId)}
  title={`Add ${section.name} Device`}
  triggerButton={<Button>Add Device</Button>}
/>
```

## Future Enhancement Opportunities
1. **Area-based filtering**: Filter entities by Home Assistant areas
2. **Device class filtering**: Filter by device class attributes
3. **Integration badges**: Show which integration provides each entity
4. **Entity health indicators**: Show if entities are unavailable/unknown
5. **Custom entity grouping**: User-defined entity collections
6. **Import/Export favorites**: Share favorite entity lists between devices