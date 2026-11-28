/**
 * Home Assistant Component Templates
 * 
 * This index file exports all available Home Assistant component templates
 * based on the HAKIT Component documentation to make them easier to import 
 * throughout the application.
 */

// Core Card Components (existing)
export * from "./AlarmCard";
export * from "./CameraCard";
export * from "./ClimateCard";
export * from "./CoverCard";
export * from "./MediaPlayerCard";
export * from "./SensorCard";
export * from "./VacuumCard";
export * from "./WeatherCard";

// New HAKIT-based Card Components
export * from "./ThermostatCard";
export * from "./BatteryCard";
export * from "./ButtonCard";
export * from "./FanControlsCard";
export * from "./LockCard";
export * from "./PersonCard";
export * from "./SwitchCard";
export * from "./TriggerCard";
export * from "./UnavailableCard";
export * from "./WeatherForecastCard";
export * from "./IframeCard";
export * from "./PictureEntityCard";

// Import existing card components from the parent directory
export { LightCard } from "../cards/LightCard";
export { SecurityCard } from "../cards/SecurityCard";