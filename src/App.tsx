import { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { useKV } from '@github/spark/hooks';
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { ThemeSettings } from "./lib/types";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SafeThemeProvider } from "./components/SafeThemeProvider";

function App() {
  console.log('App component rendering...');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appInitialized, setAppInitialized] = useState(false);
  
  // Wrap KV operations in try-catch to prevent crashes
  let activeSection: string = "connection-test";
  let setActiveSection: (value: string) => void = () => {};
  let themeSettings: ThemeSettings = {
    theme: "light",
    followHA: false,
    haThemeName: ""
  };
  
  try {
    const activeHook = useKV("active-section", "connection-test");
    const themeHook = useKV<ThemeSettings>("theme-settings", {
      theme: "light",
      followHA: false,
      haThemeName: ""
    });
    
    activeSection = activeHook[0];
    setActiveSection = activeHook[1];
    themeSettings = themeHook[0];
  } catch (kvError) {
    console.error('KV storage error:', kvError);
    if (!error) {
      setError('Storage initialization failed: ' + (kvError instanceof Error ? kvError.message : 'Unknown error'));
    }
  }

  useEffect(() => {
    console.log('App useEffect running - initializing app');
    
    // Prevent multiple initializations
    if (appInitialized) return;
    
    try {
      // Initialize immediately without delay to get to settings faster
      const timer = setTimeout(() => {
        console.log('App initialization complete');
        setLoading(false);
        setAppInitialized(true);
      }, 100); // Slightly longer delay for stability

      return () => {
        clearTimeout(timer);
      };
    } catch (initError) {
      console.error('App initialization error:', initError);
      setError('App initialization failed');
      setLoading(false);
    }
  }, [appInitialized]);

  const handleNavigation = (section: string) => {
    console.log('Navigating to section:', section);
    try {
      setActiveSection(section);
    } catch (error) {
      console.error('Navigation error:', error);
      toast.error('Navigation failed');
    }
  };

  if (loading) {
    console.log('Showing loading screen');
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading Home Assistant Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    console.log('Showing error screen:', error);
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-destructive">Application Error</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  console.log('Rendering main dashboard with activeSection:', activeSection);

  return (
    <ErrorBoundary fallback={
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center max-w-md mx-auto p-6">
          <h1 className="text-2xl font-bold mb-4 text-destructive">Application Error</h1>
          <p className="text-muted-foreground mb-6">
            The dashboard encountered an error. This might be due to a connection issue or invalid configuration.
          </p>
          <div className="space-y-3">
            <button 
              onClick={() => window.location.href = window.location.href + '?activeSection=connection-debug'}
              className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80"
            >
              Open Debug Page
            </button>
            <button 
              onClick={() => window.location.reload()} 
              className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/80"
            >
              Refresh Application
            </button>
          </div>
        </div>
      </div>
    }>
      <SafeThemeProvider settings={themeSettings}>  
        <Layout 
          sidebar={
            <Sidebar onNavigate={handleNavigation} activeItem={activeSection} />
          }
          onNavigate={handleNavigation}
          activeItem={activeSection}
        >
          <Dashboard activeSection={activeSection} />
        </Layout>
        <Toaster position="bottom-right" />
      </SafeThemeProvider>
    </ErrorBoundary>
  );
}

export default App;


