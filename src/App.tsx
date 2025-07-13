import { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { useKV } from '@github/spark/hooks';
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

function App() {
  const [activeSection, setActiveSection] = useKV("active-section", "overview");
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Simulate connection to Home Assistant
    if (!initialized) {
      toast.promise(
        new Promise((resolve) => {
          setTimeout(resolve, 1500);
        }),
        {
          loading: 'Connecting to Home Assistant...',
          success: 'Connected to Home Assistant',
          error: 'Failed to connect to Home Assistant',
        }
      );
      setInitialized(true);
    }
  }, [initialized]);

  const handleNavigation = (section: string) => {
    setActiveSection(section);
    toast.info(`Navigated to ${section}`);
  };

  return (
    <>
      <Layout 
        sidebar={<Sidebar onNavigate={handleNavigation} />}
      >
        <Dashboard activeSection={activeSection} />
      </Layout>
      <Toaster position="bottom-right" />
    </>
  );
}

export default App;