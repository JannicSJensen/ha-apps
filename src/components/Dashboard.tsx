import { useCallback, memo, useMemo } from "react";
import { DragDropTestSimple } from "./DragDropTestSimple";
import { Settings } from "./Settings";
import { ErrorBoundary } from "./ErrorBoundary";
import { SmartGroups } from "./SmartGroups";
import { Rooms } from "./Rooms";
import { EditableDashboard } from "./EditableDashboard";
import { ConnectionSetup } from "./ConnectionSetup";
import { ConnectionTest } from "./ConnectionTest";
import { SimpleConnectionTest } from "./SimpleConnectionTest";
import { BasicConnectionTest } from "./BasicConnectionTest";
import { ConnectionDebug } from "./ConnectionDebug";
import { useHAConnection } from "@/lib/ha-service";

interface DashboardProps {
  activeSection: string;
}

export const Dashboard = memo(function Dashboard({ activeSection }: DashboardProps) {
  console.log('Dashboard render - activeSection:', activeSection);
  
  // Check Home Assistant connection with error boundary
  const connectionHook = useMemo(() => {
    try {
      return useHAConnection();
    } catch (error) {
      console.error('Connection hook error:', error);
      return {
        connectionState: { connected: false, reconnecting: false, error: 'Connection hook failed' },
        hasCredentials: false
      };
    }
  }, []);
  
  const { connectionState, hasCredentials } = connectionHook;
  
  const renderSection = useCallback(() => {
    // Show connection setup prominently if not connected and not on settings page
    if (!connectionState.connected && !hasCredentials && activeSection !== "settings" && activeSection !== "connection-test") {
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
      case "connection-test":
        return <BasicConnectionTest />;
      case "connection-debug":
        return <ConnectionDebug />;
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
      <div className="w-full h-full">
        {renderSection()}
      </div>
    </ErrorBoundary>
  );
});