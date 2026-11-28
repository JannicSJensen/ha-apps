# Themed Menu Sections - Home Assistant Dashboard

## Overview

The themed menu system provides a more organized and visually appealing way to navigate your Home Assistant dashboard. Instead of a flat list of menu items, content is grouped into logical themed sections based on function and purpose.

## Key Features

### 🎨 **Themed Organization**
- Menu items are grouped into logical categories (Lighting & Energy, Climate & Environment, Security & Safety, etc.)
- Each section has its own color scheme and visual identity
- Collapsible sections to reduce clutter

### 📝 **Consistent Naming Patterns**
- Device categories: Always plural and descriptive (Smart Lighting, Power Outlets, Ventilation Fans)
- Room-based items: Location + context (Living Room, Master Bedroom, Kitchen)
- Feature sections: Action + noun (Smart Groups, Device Discovery, Analytics Hub)
- System items: Simple and direct (Dashboard Overview, Settings)

### 🎯 **Smart Naming Suggestions**
- Built-in naming suggestions based on category
- Themed naming patterns for consistency
- Quick rename with suggested alternatives

### ⚙️ **Flexible Configuration**
- Switch between themed sections and traditional flat menu
- Show/hide empty categories
- Auto-group new items into appropriate sections
- Export/import menu configurations

## Menu Sections

### Core Dashboard
**Color**: Primary | **Always Visible**: Yes
- Dashboard Overview
- Smart Groups  
- Room Navigator

### Lighting & Energy
**Color**: Accent | **Collapsible**: Yes
- Smart Lighting
- Energy Monitor
- Power Outlets

### Climate & Environment  
**Color**: Secondary | **Collapsible**: Yes
- Climate Control
- Ventilation Fans
- Weather Station

### Security & Safety
**Color**: Primary | **Collapsible**: Yes  
- Security System
- Door Locks
- Camera Network

### Water & Garden
**Color**: Muted | **Collapsible**: Yes
- Water Management
- Garden Center
- Plant Monitor

### Entertainment & Media
**Color**: Secondary | **Collapsible**: Yes
- Audio System
- Media Center
- Gaming Zone

### Automation & Tools
**Color**: Muted | **Collapsible**: Yes
- Device Discovery
- Smart Grouping
- Analytics Hub
- Card Templates

### System & Settings
**Color**: Muted | **Always Visible**: Yes
- Dashboard Settings

## Naming Convention Guidelines

### Device Categories
Use descriptive, functional names that indicate capability:
- ✅ "Smart Lighting" (indicates intelligent features)
- ✅ "Energy Monitor" (describes the monitoring function)
- ❌ "Lights" (too generic)
- ❌ "Power" (too vague)

### Room Names
Include context and specificity:
- ✅ "Master Bedroom" (specific location)
- ✅ "Living Room" (clear area designation)
- ❌ "Room 1" (no context)
- ❌ "BR" (unclear abbreviation)

### Feature Names  
Combine action words with descriptive nouns:
- ✅ "Smart Groups" (intelligent grouping)
- ✅ "Device Discovery" (automatic detection)
- ❌ "Groups" (not descriptive enough)
- ❌ "Discovery" (action unclear)

### System Names
Keep simple and direct:
- ✅ "Dashboard Overview" (clear purpose)
- ✅ "Settings" (universally understood)
- ❌ "Main Page" (not specific)
- ❌ "Config" (too technical)

## Usage Examples

### Switching Layouts
```typescript
// Access the menu layout switcher in the sidebar
// Toggle between "Themed" and "List" views
// Edit mode available for both layouts
```

### Customizing Section Names
```typescript
// Click the sparkle icon next to any menu item title
// Browse categorized naming suggestions
// Apply themed names instantly with one click
```

### Managing Sections
```typescript
// Collapse/expand sections as needed
// Hide empty categories in settings
// Auto-group new items by type
```

## Configuration Options

### Layout Settings
- **Menu Layout Style**: Choose between themed sections or traditional list
- **Compact Menu Mode**: Reduce spacing for more items
- **Section Animations**: Enable smooth expand/collapse animations

### Behavior Settings  
- **Show Empty Categories**: Display sections even when they contain no items
- **Auto-group New Items**: Automatically place new menu items in appropriate sections

### Import/Export
- **Export Settings**: Save your menu configuration as JSON
- **Import Settings**: Load a previously saved configuration
- **Reset to Defaults**: Restore original themed menu layout

## Benefits

### For Users
- **Improved Navigation**: Find items faster with logical grouping
- **Reduced Clutter**: Collapsible sections keep the interface clean  
- **Consistent Experience**: Standardized naming creates familiarity
- **Customizable**: Adapt the menu to your specific needs

### For System Organization
- **Scalability**: Easy to add new categories as your system grows
- **Maintainability**: Consistent patterns make management easier
- **Flexibility**: Switch layouts based on preference or device
- **Backup/Restore**: Export configurations for easy migration

## Technical Implementation

The themed menu system is built with:
- **React Components**: Modular, reusable UI elements
- **Persistent Storage**: Settings saved across sessions
- **Type Safety**: Full TypeScript support for reliability
- **Accessibility**: Proper keyboard navigation and screen reader support
- **Performance**: Efficient rendering with minimal re-renders

## Best Practices

1. **Use Descriptive Names**: Always prefer clarity over brevity
2. **Group Logically**: Place items where users would expect to find them  
3. **Maintain Consistency**: Follow established naming patterns
4. **Review Regularly**: Periodically assess if your groupings still make sense
5. **Export Configurations**: Backup your customizations regularly