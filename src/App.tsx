import { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { useKV } from '@github/spark/hooks';
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { ConnectionSetup } from "./components/ConnectionSetup";
import { useHAConnection } from "./lib/ha-service";
import { ThemeSettings } from "./lib/types";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SafeThemeProvider } from "./components/SafeThemeProvider";

function App() {
  const [appError, setAppError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useKV("active-section", "overview");
  const [initialized, setInitialized] = useState(false);
  const [themeSettings] = useKV<ThemeSettings>("theme-settings", {
    theme: "auto",
    followHA: true,
    haThemeName: ""
  });

  // Initialize connection state safely
  let connectionState, hasCredentials;
  try {
    const haConnection = useHAConnection();
    connectionState = haConnection.connectionState;
    hasCredentials = haConnection.hasCredentials;
  } catch (error) {
    console.error('Failed to initialize HA connection:', error);
    connectionState = { connected: false, reconnecting: false, error: null };
    hasCredentials = false;
  }

  useEffect(() => {
    // Initialize the dashboard
    if (!initialized) {
      try {
        if (!hasCredentials) {
          toast.info("Please connect to your Home Assistant instance");
        } else if (!connectionState.connected) {
          toast.loading('Connecting to Home Assistant...', { id: 'ha-connection' });
        }
        setInitialized(true);
      } catch (error) {
        console.error('Initialization error:', error);
        setAppError('Failed to initialize application');
      }
    }

    // Update connection toast
    if (connectionState.connected) {
      toast.success('Connected to Home Assistant', { id: 'ha-connection' });
    } else if (connectionState.error && initialized) {
      toast.error(`Failed to connect: ${connectionState.error}`, { id: 'ha-connection' });
    }
  }, [initialized, connectionState, hasCredentials]);

  const handleNavigation = (section: string) => {
    try {
      setActiveSection(section);
      toast.info(`Navigated to ${section}`);
    } catch (error) {
      console.error('Navigation error:', error);
      toast.error('Navigation failed');
    }
  };

  // If there's an app error, show a minimal UI
  if (appError) {
    return (
      <>
        <div className="min-h-screen bg-background text-foreground p-4">
          <div className="max-w-md mx-auto mt-16">
            <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-lg">
              <h1 className="text-lg font-semibold mb-2">Application Error</h1>
              <p className="text-sm text-muted-foreground mb-4">{appError}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
        <Toaster position="bottom-right" />
      </>
    );
  }

  // Create the app content
  const appContent = (
    <Layout 
      sidebar={<Sidebar onNavigate={handleNavigation} activeItem={activeSection} />}
      onNavigate={handleNavigation}
      activeItem={activeSection}
    >
      <Dashboard activeSection={activeSection} />
    </Layout>
  );

  // Use ErrorBoundary to catch any theme provider errors
  return (
    <>
      <ErrorBoundary fallback={appContent}>
        <SafeThemeProvider settings={themeSettings}>
          {appContent}
        </SafeThemeProvider>
      </ErrorBoundary>
      <Toaster position="bottom-right" />
    </>
  );
}
export default App;

