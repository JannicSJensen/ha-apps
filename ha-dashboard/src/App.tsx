import { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { useKV } from '@github/spark/hooks';
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { ThemeSettings } from "./lib/types";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Default theme settings to ensure we always have valid settings
const defaultThemeSettings: ThemeSettings = {
  theme: "light",
  followHA: false,
  haThemeName: ""
};

function App() {
  console.log('App component rendering...');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appInitialized, setAppInitialized] = useState(false);
  
  // Initialize with safe defaults
  const [activeSection, setActiveSection] = useKV("active-section", "connection-test");
  const [themeSettings, setThemeSettings] = useKV<ThemeSettings>("theme-settings", defaultThemeSettings);

  // Ensure theme settings are always valid
  const safeThemeSettings: ThemeSettings = {
    theme: themeSettings?.theme || "light",
    followHA: themeSettings?.followHA || false,
    haThemeName: themeSettings?.haThemeName || ""
  };

  useEffect(() => {
    console.log('App useEffect running - initializing app');
    
    // Prevent multiple initializations
    if (appInitialized) return;
    
    try {
      // Initialize immediately
      const timer = setTimeout(() => {
        console.log('App initialization complete');
        setLoading(false);
        setAppInitialized(true);
      }, 100);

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
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: 'white',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '32px',
            height: '32px',
            border: '3px solid #e5e5e5',
            borderTop: '3px solid #3498db',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p style={{ color: '#666' }}>Loading Home Assistant Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    console.log('Showing error screen:', error);
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: 'white',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#dc2626' }}>Application Error</h1>
          <p style={{ color: '#666', marginBottom: '16px' }}>{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            style={{
              padding: '8px 16px',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  console.log('Rendering main dashboard with activeSection:', activeSection, 'theme:', safeThemeSettings);

  return (
    <ErrorBoundary fallback={
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: 'white',
        fontFamily: 'system-ui, sans-serif'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', margin: '0 auto', padding: '24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#dc2626' }}>Application Error</h1>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            The dashboard encountered an error. This might be due to a connection issue or invalid configuration.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              onClick={() => window.location.href = window.location.href + '?activeSection=connection-debug'}
              style={{
                width: '100%',
                padding: '8px 16px',
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Open Debug Page
            </button>
            <button 
              onClick={() => window.location.reload()} 
              style={{
                width: '100%',
                padding: '8px 16px',
                backgroundColor: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Refresh Application
            </button>
          </div>
        </div>
      </div>
    }>
      {/* Temporarily use basic styling to test if theme is the issue */}
      <div style={{ 
        display: 'flex', 
        height: '100vh', 
        width: '100%', 
        overflow: 'hidden',
        backgroundColor: '#fafafa',
        fontFamily: 'IBM Plex Sans, system-ui, sans-serif'
      }}>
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
      </div>
    </ErrorBoundary>
  );
}

export default App;


