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
  const [activeSection, setActiveSection] = useKV("active-section", "overview");
  const { connectionState, hasCredentials } = useHAConnection();
  const [initialized, setInitialized] = useState(false);
  const [themeSettings] = useKV<ThemeSettings>("theme-settings", {
    theme: "auto",
    followHA: true,
    haThemeName: ""
  });

  useEffect(() => {
    // Initialize the dashboard
    if (!initialized) {
      if (!hasCredentials) {
        toast.info("Please connect to your Home Assistant instance");
      } else if (!connectionState.connected) {
        toast.loading('Connecting to Home Assistant...', { id: 'ha-connection' });
      }
      setInitialized(true);
    }

    // Update connection toast
    if (connectionState.connected) {
      toast.success('Connected to Home Assistant', { id: 'ha-connection' });
    } else if (connectionState.error && initialized) {
      toast.error(`Failed to connect: ${connectionState.error}`, { id: 'ha-connection' });
    }
  }, [initialized, connectionState, hasCredentials]);

  const handleNavigation = (section: string) => {
    setActiveSection(section);
    toast.info(`Navigated to ${section}`);
  };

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

