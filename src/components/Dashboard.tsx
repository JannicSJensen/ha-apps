import { useState, useEffect, useRef, useCallback, memo } from "react";
import { DragDropTestSimple } from "./DragDropTestSimple";
import { Settings } from "./Settings";
import { ErrorBoundary } from "./ErrorBoundary";
import { SmartGroups } from "./SmartGroups";
import { Rooms } from "./Rooms";
import { EditableDashboard } from "./EditableDashboard";
import { 
  usePerformanceMonitor, 
  PerformanceProfiler,
  useMemoryLeakDetector 
} from "../hooks";

interface DashboardProps {
  activeSection: string;
}

export const Dashboard = memo(function Dashboard({ activeSection }: DashboardProps) {
  console.log('Dashboard render - activeSection:', activeSection);
  
  // Performance monitoring
  usePerformanceMonitor('Dashboard', {
    maxRenders: 30,
    timeWindow: 5000,
    enableLogging: false
  });
  
  // Memory leak detection
  useMemoryLeakDetector('Dashboard');
  
  const renderSection = useCallback(() => {
    switch (activeSection) {
      case "settings":
        return <Settings />;
      case "smart-groups":
        return (
          <EditableDashboard sectionId="smart-groups" title="Smart Groups">
            <SmartGroups />
          </EditableDashboard>
        );
      case "rooms":
        return (
          <EditableDashboard sectionId="rooms" title="Rooms">
            <Rooms />
          </EditableDashboard>
        );
      case "drag-drop-test":
      case "drag-drop-test-full":
        return (
          <EditableDashboard sectionId="drag-drop-test" title="Drag & Drop Test">
            <DragDropTestSimple />
          </EditableDashboard>
        );
      case "overview":
        return (
          <EditableDashboard sectionId="overview" title="Home Assistant Dashboard">
            <div className="grid gap-4 mt-6">
              <div className="bg-card rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">Welcome</h2>
                <p className="text-muted-foreground">
                  This is your Home Assistant dashboard. Use the sidebar to navigate between sections.
                </p>
              </div>
              <div className="bg-card rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">Quick Actions</h2>
                <p className="text-muted-foreground">
                  Navigate to different sections using the menu on the left. You can also edit the menu
                  by enabling edit mode in the settings. Click "Edit Page" to add cards and customize layouts.
                </p>
              </div>
            </div>
          </EditableDashboard>
        );
      default:
        return (
          <EditableDashboard sectionId={activeSection} title={`Dashboard - ${activeSection}`}>
            <div className="bg-card rounded-lg p-4 mt-6">
              <h2 className="text-lg font-semibold mb-2">Custom Dashboard</h2>
              <p className="text-muted-foreground">
                This is a custom dashboard section. Use the "Edit Page" button to add Home Assistant cards and templates.
              </p>
            </div>
          </EditableDashboard>
        );
    }
  }, [activeSection]);
  
  return (
    <ErrorBoundary>
      <PerformanceProfiler id={`Dashboard-${activeSection}`}>
        <div className="w-full h-full">
          {renderSection()}
        </div>
      </PerformanceProfiler>
    </ErrorBoundary>
  );
});