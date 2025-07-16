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
  const [activeSection, setActiveSection] = useKV("active-section", "overview");
  const [themeSettings] = useKV<ThemeSettings>("theme-settings", {
    theme: "light",
    followHA: false,
    haThemeName: ""
  });
  const [appReady, setAppReady] = useState(false);

  // Initialize the app after first render
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppReady(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleNavigation = (section: string) => {
    try {
      setActiveSection(section);
    } catch (error) {
      console.error('Navigation error:', error);
      toast.error('Navigation failed');
    }
  };

  if (!appReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading Home Assistant Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary fallback={
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Application Error</h1>
          <p className="text-muted-foreground">Please refresh the page to retry.</p>
        </div>
      </div>
    }>
      <SafeThemeProvider settings={themeSettings}>
        <Layout 
          sidebar={<Sidebar onNavigate={handleNavigation} activeItem={activeSection} />}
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

