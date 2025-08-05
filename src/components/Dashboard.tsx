import { useState, useEffect, useRef, useCallback, memo } from "react";
import { DragDropTestSimple } from "./DragDropTestSimple";
import { Settings } from "./Settings";
import { ErrorBoundary } from "./ErrorBoundary";
import { SmartGroups } from "./SmartGroups";
import { Rooms } from "./Rooms";
import { EditableDashboard } from "./EditableDashboard";
import { ConnectionSetup } from "./ConnectionSetup";
import { useHAConnection } from "@/lib/ha-service";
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
  
  // Check Home Assistant connection
  const { connectionState, hasCredentials } = useHAConnection();
  
  const renderSection = useCallback(() => {
    // Show connection setup prominently if not connected and not on settings page
    if (!connectionState.connected && !hasCredentials && activeSection !== "settings") {
      return (
        <div className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-6">
          <div className="text-center space-y-4 mb-8">
            <h1 className="text-3xl font-bold">Welcome to Home Assistant Dashboard</h1>
            <p className="text-muted-foreground text-lg max-w-md">
              Connect to your Home Assistant instance to start managing your smart home devices
            </p>
          </div>
          <ConnectionSetup />
        </div>
      );
    }
    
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
              {!connectionState.connected && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                  <h3 className="text-amber-800 font-semibold mb-2">Connection Required</h3>
                  <p className="text-amber-700 text-sm mb-3">
                    You need to connect to Home Assistant to access all dashboard features.
                  </p>
                  <ConnectionSetup />
                </div>
              )}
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
  }, [activeSection, connectionState.connected, hasCredentials]);
  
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