import { useCallback, memo } from "react";
import { Settings } from "./Settings";
import { ErrorBoundary } from "./ErrorBoundary";
import { SmartGroups } from "./SmartGroups";
import { Rooms } from "./Rooms";
import { EditableDashboard } from "./EditableDashboard";
import { ConnectionSetup } from "./ConnectionSetup";
import { BasicConnectionTest } from "./BasicConnectionTest";
import { ConnectionDebug } from "./ConnectionDebug";
import { HATestConnection } from "./HATestConnection";

interface DashboardProps {
  activeSection: string;
}

export const Dashboard = memo(function Dashboard({ activeSection }: DashboardProps) {
  console.log('Dashboard render - activeSection:', activeSection);
  
  const renderSection = useCallback(() => {
    switch (activeSection) {
      case "overview":
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">Home Assistant Dashboard</h1>
            <p className="text-lg text-muted-foreground">
              Welcome to your Home Assistant control center. Configure your connection in Settings to get started.
            </p>
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold mb-2">Getting Started</h3>
              <p className="text-sm text-blue-800">
                1. Navigate to Settings to configure your Home Assistant connection<br/>
                2. Add your Home Assistant URL and Long-Lived Access Token<br/>
                3. Test your connection and start managing your devices
              </p>
            </div>
          </div>
        );

      case "settings":
        return <Settings />;

      case "connection-test":
        return (
          <div className="space-y-4">
            <BasicConnectionTest />
            <HATestConnection />
          </div>
        );

      case "connection-debug":
        return <ConnectionDebug />;

      case "connection-setup":
        return <ConnectionSetup />;

      case "smart-groups":
        try {
          return (
            <EditableDashboard sectionId="smart-groups" title="Smart Groups">
              <SmartGroups />
            </EditableDashboard>
          );
        } catch (error) {
          console.error('Smart Groups error:', error);
          return <div className="p-4 text-red-600">Error loading Smart Groups</div>;
        }

      case "rooms":
        try {
          return (
            <EditableDashboard sectionId="rooms" title="Rooms">
              <Rooms />
            </EditableDashboard>
          );
        } catch (error) {
          console.error('Rooms error:', error);
          return <div className="p-4 text-red-600">Error loading Rooms</div>;
        }

      case "templates":
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Card Templates</h2>
            <p className="text-muted-foreground">Browse and manage your Home Assistant card templates</p>
          </div>
        );

      case "device-discovery":
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Device Discovery</h2>
            <p className="text-muted-foreground">Discover and add new devices to your dashboard</p>
          </div>
        );

      case "device-analytics":
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Device Analytics</h2>
            <p className="text-muted-foreground">View analytics and usage patterns for your devices</p>
          </div>
        );

      case "intelligent-grouping":
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Intelligent Grouping</h2>
            <p className="text-muted-foreground">Smart device grouping based on usage patterns</p>
          </div>
        );

      // Editable dashboards for device categories
      case "lights":
      case "climate":
      case "security":
      case "fans":
      case "energy":
      case "switches":
      case "water":
      case "garden":
      case "bedroom":
        try {
          return <EditableDashboard sectionId={activeSection} />;
        } catch (error) {
          console.error(`Dashboard error for ${activeSection}:`, error);
          return (
            <div className="p-4 text-red-600">
              Error loading {activeSection} dashboard. Please try refreshing.
            </div>
          );
        }

      // Custom menu items
      default:
        try {
          return <EditableDashboard sectionId={activeSection} />;
        } catch (error) {
          console.error(`Custom dashboard error for ${activeSection}:`, error);
          return (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold capitalize">{activeSection.replace('-', ' ')}</h2>
              <p className="text-muted-foreground">This section is being configured...</p>
            </div>
          );
        }
    }
  }, [activeSection]);

  return (
    <main className="flex-1 h-full overflow-auto bg-background">
      <ErrorBoundary
        fallback={
          <div className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2 text-red-600">Dashboard Error</h2>
            <p className="text-gray-600 mb-4">
              Unable to load this section. Try navigating to Settings to configure your connection.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Refresh Page
            </button>
          </div>
        }
      >
        <div className="p-6">
          {renderSection()}
        </div>
      </ErrorBoundary>
    </main>
  );
});