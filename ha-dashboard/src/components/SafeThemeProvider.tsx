import { ReactNode, useEffect, useState } from "react";
import { ThemeSettings } from "@/lib/types";
import { toast } from "sonner";
import { CustomThemeProvider } from "./CustomThemeProvider";

/**
 * A safe wrapper around the ThemeProvider that ensures stability
 */
export function SafeThemeProvider({ 
  children, 
  settings 
}: { 
  children: ReactNode;
  settings: ThemeSettings 
}) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // Validate theme settings
      if (!settings || typeof settings !== 'object') {
        throw new Error('Invalid theme settings');
      }

      // Ensure we have valid theme value
      const validThemes = ['light', 'dark', 'auto'];
      if (!validThemes.includes(settings.theme)) {
        console.warn(`Invalid theme "${settings.theme}", defaulting to light`);
        settings.theme = 'light';
      }

      setIsReady(true);
      setError(null);
    } catch (err) {
      console.error('Theme initialization error:', err);
      setError(err instanceof Error ? err.message : 'Theme initialization failed');
      // Still mark as ready to show fallback content
      setIsReady(true);
    }
  }, [settings]);

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing theme...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center bg-red-50 border border-red-200 rounded-lg m-4">
        <h2 className="text-lg font-semibold mb-2 text-red-800">Theme Configuration Error</h2>
        <p className="text-red-600 mb-4">{error}</p>
        <div className="bg-white p-4 rounded border">
          {children}
        </div>
      </div>
    );
  }

  // Use our stable custom theme provider
  return (
    <CustomThemeProvider settings={settings}>
      {children}
    </CustomThemeProvider>
  );
}