# Product Requirements Document: Home Assistant Dashboard

## Core Purpose & Success
- **Mission Statement**: A beautiful, intuitive dashboard to control and monitor Home Assistant devices and automations.
- **Success Indicators**: Users can view real-time device states, control devices with minimal latency, and access key information at a glance.
- **Experience Qualities**: Responsive, Intuitive, Beautiful

## Project Classification & Approach
- **Complexity Level**: Light Application (multiple features with basic state)
- **Primary User Activity**: Acting (controlling smart home devices)

## Thought Process for Feature Selection
- **Core Problem Analysis**: Smart home users need a clean, simple interface to monitor and control their various smart home devices.
- **User Context**: Users will engage with this site on various devices (desktop, mobile, tablet) to quickly check status and control home devices.
- **Critical Path**: Login → View device status → Control device → Receive feedback
- **Key Moments**: 
  1. Turning on/off lights and adjusting brightness
  2. Controlling climate settings
  3. Monitoring security devices
  4. Adding and managing devices on the dashboard

## Essential Features
1. **Real-time Home Assistant API Integration**
   - Functionality: Connect to Home Assistant via WebSocket API to fetch live data and send commands
   - Purpose: Provide real-time device status and control
   - Success criteria: Devices update within 1 second of state changes

2. **Device Control Cards**
   - Functionality: Control various device types (lights, climate, security, fans, covers, sensors, etc.) from specialized cards
   - Purpose: Provide intuitive interface for each device type with appropriate controls
   - Success criteria: Users can control devices with minimal clicks/taps
   - Enhanced device support: Includes fans with speed control, covers with position feedback, and comprehensive sensor monitoring

3. **Room-Specific Dashboards**
   - Functionality: Detailed dashboards for each room/area showing all devices and controls
   - Purpose: Provide comprehensive room-based device management and environmental monitoring
   - Success criteria: Users can navigate to room dashboards and control all room devices from one interface
   - Features:
     - Room header with device count and quick actions
     - Device overview cards showing all device types in the room
     - Environmental monitoring (temperature, humidity, air quality, lighting)
     - Quick action buttons for common room operations (all lights on/off, temperature control, etc.)
     - Room routines (morning, night, away mode) with customizable actions
     - Tabbed interface for devices, environment, security, and automation
     - Real-time activity feed showing recent device changes

4. **Comprehensive Device Controls**
   - Functionality: Advanced controls for each device type with appropriate interfaces
   - Purpose: Provide specialized control interfaces optimized for each device type
   - Success criteria: All device types have appropriate controls with visual feedback
   - Device Types:
     - Lights: On/off, brightness, color modes with visual feedback
     - Climate: Temperature control, mode switching, current vs target display
     - Switches: Simple on/off with power consumption display
     - Locks: Lock/unlock with security status and battery level
     - Fans: Speed control, preset modes, on/off switching
     - Sensors: Real-time value display with units and device class icons
     - Cameras: Live stream preview with start/stop controls
     - Covers: Position control, open/close/stop actions

5. **Room Quick Actions & Routines**
   - Functionality: Pre-defined and custom actions for entire rooms
   - Purpose: Enable users to control multiple devices with single actions
   - Success criteria: Users can execute room-wide actions quickly and reliably
   - Features:
     - Quick actions: All lights on/off, comfortable temperature, fan control, security lock
     - Room routines: Morning (lights + temperature), Night (secure + dim), Away (secure + energy save)
     - Custom routine creation with device selection and action configuration
     - Visual feedback during execution with loading states and success/error messages

6. **Room Automation System**
   - Functionality: Create and manage room-specific automations with triggers and actions
   - Purpose: Enable users to automate room behaviors based on time, sensors, or device states
   - Success criteria: Users can create, modify, and manage automations for each room
   - Features:
     - Time-based triggers (schedule lights, temperature changes)
     - Device state triggers (motion sensors, door contacts)
     - Quick automation templates (morning lights, night security)
     - Action selection from available room devices
     - Enable/disable automation management
     - Automation activity tracking and history

7. **Environmental Monitoring**
   - Functionality: Display environmental data from sensors in each room
   - Purpose: Provide comprehensive environmental awareness for each space
   - Success criteria: Users can monitor temperature, humidity, air quality, and lighting in real-time
   - Features:
     - Temperature monitoring with comfort status indicators
     - Humidity tracking with dry/comfortable/humid feedback
     - Air quality monitoring with AQI ratings and color coding
     - Light level measurement with brightness categories
     - Power consumption tracking for energy awareness
     - Historical trending for environmental data

8. **Card Customization & Drag-and-Drop**
   - Functionality: Customize card titles, appearance, and reorder cards using drag-and-drop interface
   - Purpose: Allow users to personalize their dashboard layout and card presentation
   - Success criteria: Users can customize card titles, apply styles, and reorder cards intuitively
   - Implementation: Uses @dnd-kit library for modern, accessible drag-and-drop functionality
   - Features:
     - Custom card titles with multiple style options (centered, bold, uppercase, minimal)
     - Card color themes (primary, secondary, accent, muted, warning)
     - Icon visibility and size customization
     - Compact mode for space-efficient layouts
     - Drag-and-drop reordering with visual feedback using @dnd-kit
     - Bulk operations for multiple cards (style changes, organization)
     - Quick actions panel for efficient card management
     - Alphabetical and type-based sorting options

4. **Sidebar Navigation**
   - Functionality: Navigate between different sections of the dashboard
   - Purpose: Organize devices into logical categories
   - Success criteria: Users can quickly find the devices they want to control

6. **Room/Area Management**
   - Functionality: Auto-discover and display areas from Home Assistant, organize devices by room/area
   - Purpose: Provide spatial organization of devices that matches physical home layout
   - Success criteria: Users can view devices organized by room, auto-populated from Home Assistant areas
   - Implementation: Uses Home Assistant's area registry and device/entity registry APIs to automatically group devices by location
   - Auto-Discovery: Automatically retrieves areas from Home Assistant on connection
   - Device Association: Maps devices to areas through device registry and entity registry lookups
   - Visual Organization: Displays devices grouped by room with device type categorization (lights, climate, locks, fans, switches, cameras, sensors)

7. **Menu Customization**
   - Functionality: Add, remove, edit, and rename navigation menu items
   - Purpose: Allow users to customize dashboard sections based on their needs
   - Success criteria: Users can create custom navigation items, rename existing ones, and remove unwanted ones
   - Menu editor: Visual interface for adding new menu items with custom icons
   - Menu item renaming: Edit existing menu item titles and icons through inline editor
   - Persistence: Custom menu structure and names saved between sessions
   - Drag-and-drop reordering: Intuitive drag interface for reordering menu items using @dnd-kit
   - Visual feedback: Clear visual indicators when dragging and dropping menu items
   - Dashboard types: Each menu item can have its own dashboard type (default, rooms, or custom)
   - Menu item deletion: Ability to delete any menu item except core system items (Overview, Settings)
   - Edit mode controls: Pencil icon for renaming, trash icon for deletion, all accessible in edit mode

8. **Dashboard Layout Settings**
   - Functionality: Customize the layout of each dashboard section independently
   - Purpose: Allow users to optimize the layout for different types of devices and screen sizes
   - Success criteria: Users can adjust grid columns, spacing, card sizes, and visibility options
   - Per-Dashboard Settings: Each menu item/section has its own layout settings
   - Grid Columns: Control number of columns per screen size (mobile, tablet, desktop, wide)
   - Card Size Options: Compact, normal, or large cards for different information density
   - Gap Size Options: Small, medium, or large spacing between cards for visual preference
   - Title Visibility: Option to show/hide dashboard titles for maximizing space
   - Layout Presets: Save favorite layout configurations and apply them to any dashboard
   - Quick Access: Apply layout presets from a dropdown in each dashboard

9. **Card Editing System**
   - Functionality: Edit and customize dashboard cards, including changing card templates
   - Purpose: Allow users to personalize their dashboard cards and switch between different card types
   - Success criteria: Users can change card templates, customize titles, and reorder cards
   - Card template selection: Choose from 10+ different card templates (lights, climate, security, sensors, media, etc.)
   - Live preview: See changes in real-time while editing
   - Custom titles: Override default entity names with custom titles
   - Card reordering: Drag cards up/down to change their position
   - Card deletion: Remove cards from the dashboard
   - Edit mode toggle: Switch between view and edit modes with clear visual indicators
   - Unsaved changes tracking: Visual feedback when changes haven't been saved
   - Card persistence: All customizations saved and restored between sessions

10. **Device Management**
   - Functionality: Add, remove, and organize devices on the dashboard
   - Purpose: Customize the dashboard to show only relevant devices
   - Success criteria: Users can easily select which devices to display and manage them
   - Auto-categorization: Devices are automatically added to their appropriate category dashboards (e.g., lights to Lights dashboard)

11. **Area/Room-Based Smart Groups**
   - Functionality: Group devices by room or area from Home Assistant with comprehensive device type support
   - Purpose: Allow users to control multiple devices in a location with a single interface
   - Success criteria: Users can add rooms from Home Assistant and control all devices in that area
   - Area integration: Automatically discovers and uses Home Assistant areas for intuitive room organization
   - Dynamic updates: Room contents automatically update when devices are added to areas in Home Assistant
   - Device type tabs: Each room card shows organized tabs for lights, climate, switches, fans, covers, sensors, media players, and security
   - Smart controls: Fans show speed percentage, covers show position, sensors display appropriate icons and values

12. **Theme Customization**
   - Functionality: Allow users to customize the dashboard appearance with different themes
   - Purpose: Enhance user experience with personalization options
   - Success criteria: Users can switch between light, dark, auto, and Home Assistant themes
   - Integration: Themes sync with Home Assistant's own theme system when selected
   - Theme presets: Save and quickly access favorite theme configurations

10. **Component Templates**
   - Functionality: Standardized templates for all Home Assistant entity types
   - Purpose: Provide consistent, well-designed interfaces for any HA component
   - Success criteria: Templates handle both connected and demo modes gracefully
   - Template library: Includes templates for all major entity types (lights, climate, security, etc.)

## Design Direction

### Visual Tone & Identity
- **Emotional Response**: Calm, confident, in control
- **Design Personality**: Modern, elegant, minimalist
- **Visual Metaphors**: Clean home environment, command center
- **Simplicity Spectrum**: Minimal interface with clear, focused controls

### Color Strategy
- **Color Scheme Type**: Monochromatic with accent colors
- **Primary Color**: Deep blue (#1a365d) - communicates stability and trust
- **Secondary Colors**: Light blue-gray (#e2e8f0) - creates calm, neutral background
- **Accent Color**: Teal (#0d9488) - draws attention to active elements
- **Color Psychology**: Blue creates a sense of trust and reliability
- **Color Accessibility**: All color combinations meet WCAG AA contrast requirements
- **Foreground/Background Pairings**: 
  - Background (#f8fafc) / Foreground (#1e293b): 10:1 contrast
  - Card (#ffffff) / Card Foreground (#0f172a): 16:1 contrast
  - Primary (#1a365d) / Primary Foreground (#f8fafc): 9:1 contrast

### Typography System
- **Font Pairing Strategy**: Montserrat for headings, Inter for body text - creates clear hierarchy
- **Typographic Hierarchy**: Clear size differentiation between headers and body text
- **Font Personality**: Modern, clean, highly readable
- **Readability Focus**: Generous line height and spacing for optimal reading
- **Typography Consistency**: Consistent font weights and sizes across similar elements
- **Which fonts**: Montserrat (500, 600, 700), Inter (400, 500, 600, 700)
- **Legibility Check**: Both fonts are highly legible at all sizes used in the application

### Visual Hierarchy & Layout
- **Attention Direction**: Primary actions and status indicators draw the eye
- **White Space Philosophy**: Generous white space creates focus on individual cards
- **Grid System**: Responsive grid layout for device cards with customizable columns
- **Responsive Approach**: Layout adapts to available screen size with consistent card sizes
- **Content Density**: Adjustable density from compact to large cards based on user preference

### Animations
- **Purposeful Meaning**: Subtle animations indicate loading states and transitions
- **Hierarchy of Movement**: Loading spinners and button state changes have priority
- **Contextual Appropriateness**: Animations are brief and functional, not distracting
- **Drag Interaction Feedback**: Visual feedback during drag operations enhances usability
- **Transition Animations**: Smooth transitions between UI states to maintain context

### UI Elements & Component Selection
- **Component Usage**: Cards for devices, buttons for actions, switches for toggles, dialogs for device selection
- **Component Customization**: Tailwind classes customize the shadcn components
- **Component States**: Clear visual feedback for hover, active, and disabled states
- **Icon Selection**: Phosphor icons for consistent, meaningful visual language
- **Component Hierarchy**: Device cards as primary elements, controls as secondary
- **Spacing System**: Consistent padding and margin values using Tailwind's spacing scale with customizable gap sizes
- **Mobile Adaptation**: Stack cards vertically on smaller screens with adjustable columns
- **Component Templates**: Standard templates for all Home Assistant entity types, following design system guidelines
- **Template Flexibility**: Templates support both connected (real HA entities) and demo (static props) modes
- **Drag and Drop Interactions**: Intuitive drag handles, animated transitions, and clear drop indicators
- **Edit Mode Indicators**: Clear visual differentiation between view mode and edit mode
- **Layout Settings Interface**: Intuitive dialog for customizing dashboard layout parameters
- **Layout Preset System**: Consistent interface for saving, editing, and applying layout configurations

### Visual Consistency Framework
- **Design System Approach**: Component-based design with reusable card templates
- **Style Guide Elements**: Colors, typography, spacing, and component styles
- **Visual Rhythm**: Consistent card layouts create predictable patterns
- **Brand Alignment**: Clean, modern aesthetic aligns with smart home technology
- **Layout Flexibility**: Each dashboard maintains its own layout settings while preserving visual consistency
- **Layout Presets System**: Save and apply consistent layout configurations across multiple dashboards

### Theme Settings
- **Theme Options**: Four main options - Auto (system preference), Light, Dark, and Home Assistant
- **Home Assistant Integration**: Option to follow Home Assistant themes and select specific themes from HA
- **Quick Switching**: Quick theme toggle buttons for immediate visual feedback
- **Persistence**: Theme preferences saved between sessions
- **Theme Presets**: Save and quickly switch between multiple custom theme configurations
- **Preset Management**: Create, rename, and delete custom theme presets

### Accessibility & Readability
- **Contrast Goal**: All text meets WCAG AA compliance
- **Layout Adaptability**: Customizable layout and card size options support various visual needs

## Edge Cases & Problem Scenarios
- **Potential Obstacles**: Connection issues with Home Assistant server, selecting devices across different domains
- **Edge Case Handling**: Provide clear error states, reconnection options, and device filtering capabilities
- **Technical Constraints**: API rate limiting, connection latency

## Implementation Considerations
- **Scalability Needs**: Support for many different device types and quantities
- **Testing Focus**: Validate real-time updates, connection reliability, and device selection interface
- **Critical Questions**: How to handle authentication, token refresh, and entity filtering?
- **Drag-and-Drop Implementation**: Uses @dnd-kit library for modern, accessible drag-and-drop functionality
  - Replaced legacy react-beautiful-dnd with @dnd-kit for better performance and accessibility
  - Supports menu reordering and card reordering with visual feedback
  - Optimized for touch and mouse interactions
  - Follows modern React patterns with hooks-based API

## Reflection
- This approach provides a clean, focused interface specifically designed for Home Assistant control.
- We assume users prioritize quick access, customization, and control over detailed analytics.
- Exception handling for connection issues, clear feedback, and intuitive device management will make this solution truly exceptional.