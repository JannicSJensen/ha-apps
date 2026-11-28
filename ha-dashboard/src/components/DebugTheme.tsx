import { useState, useEffect } from "react";

/**
 * Debug component to help diagnose theme issues
 */
export function DebugTheme() {
  const [haKit, setHaKit] = useState<any>(null);
  
  useEffect(() => {
    // Dynamically import ha-component-kit to check what's available
    import('ha-component-kit').then((module) => {
      setHaKit(module);
      console.log("HA Component Kit module:", module);
    }).catch(error => {
      console.error("Error importing ha-component-kit:", error);
    });
  }, []);

  return (
    <div className="p-4 bg-card border rounded-md">
      <h3 className="font-medium mb-2">Theme Debug Information</h3>
      <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-40">
        {haKit ? JSON.stringify(haKit, null, 2) : "Loading..."}
      </pre>
    </div>
  );
}