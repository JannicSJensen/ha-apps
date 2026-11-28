# Home Assistant Component Templates

This directory contains component templates inspired by the [ha-component-kit](https://github.com/shannonhochkins/ha-component-kit) library.

## Available Templates

Each template provides a standalone component that can be used with or without a real Home Assistant entity:

- **AlarmCard**: For alarm control panels (arm/disarm)
- **CameraCard**: For camera feeds with image refresh functionality
- **ClimateCard**: For climate controls (temperature, modes, fan)
- **CoverCard**: For blinds, curtains, and other cover entities
- **LightCard**: For controlling lights (on/off, brightness)
- **MediaPlayerCard**: For media players with playback controls
- **SecurityCard**: For locks and security devices
- **SensorCard**: For displaying sensor values with optional history
- **VacuumCard**: For robot vacuum cleaners
- **WeatherCard**: For weather entities with forecast

## Usage

All components are designed to work in two modes:

1. **Connected Mode**: When a valid Home Assistant `entityId` is provided
2. **Demo Mode**: When no `entityId` is provided, showing sample data

### Basic Usage

```tsx
// Import specific component
import { ClimateCard } from "@/components/templates";

// Use with Home Assistant entity
<ClimateCard name="Living Room" entityId="climate.living_room" />

// Use in demo mode
<ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
```

### Common Props

Most components share these common props:

- `name`: Display name for the entity (required)
- `entityId`: Home Assistant entity ID (optional)
- Other component-specific props for demo mode (see individual components)

## Demo & Testing

You can see all available templates in the "Templates" section of the dashboard. This section shows examples of each component in demo mode.

## Customizing

These components are designed to be customized further as needed. You can:

1. Modify the visual styling
2. Add additional functionality
3. Create new component templates following the same pattern

## Adding New Templates

To create a new template:

1. Create a new file in this directory (e.g., `NewComponent.tsx`)
2. Follow the pattern of existing templates
3. Add the component to the `index.ts` export file
4. Add it to the Templates showcase component