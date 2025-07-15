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
      toast.info(`Navigated to ${section}`);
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

  // Create the app content without complex error boundaries initially
  return (
    <SafeThemeProvider settings={themeSettings}>
      <Layout 
        sidebar={<Sidebar onNavigate={handleNavigation} activeItem={activeSection} />}
        onNavigate={handleNavigation}
        activeItem={activeSection}
      >
        <ErrorBoundary>
          <Dashboard activeSection={activeSection} />
        </ErrorBoundary>
      </Layout>
      <Toaster position="bottom-right" />
    </SafeThemeProvider>
  );
}
export default App;

