import { ReactNode, useEffect, useState } from "react";
import { ThemeSettings } from "@/lib/types";
import { toast } from "sonner";
import { CustomThemeProvider } from "./CustomThemeProvider";

/**
 * A safe wrapper around the ThemeProvider from ha-component-kit
 * that handles potential errors or unavailability
 */
export function SafeThemeProvider({ 
  children, 
  settings 
}: { 
  children: ReactNode;
  settings: ThemeSettings 
}) {
  const [haThemeProviderFailed, setHaThemeProviderFailed] = useState(false);

  // Try to safely use the ha-component-kit ThemeProvider
  if (!haThemeProviderFailed) {
    try {
      // Using require here to avoid build errors
      const haComponentKit = require('ha-component-kit');
      
      if (haComponentKit && typeof haComponentKit.ThemeProvider === 'function') {
        const { ThemeProvider } = haComponentKit;
        
        return (
          <ThemeProvider theme={settings.theme || "auto"}>
            {children}
          </ThemeProvider>
        );
      } else {
        // If ThemeProvider doesn't exist, use fallback
        setHaThemeProviderFailed(true);
      }
    } catch (e) {
      console.error("Failed to use ha-component-kit ThemeProvider:", e);
      setHaThemeProviderFailed(true);
      toast.error("Using simplified theme provider");
    }
  }
  
  // Use our custom theme provider as fallback
  return (
    <CustomThemeProvider settings={settings}>
      {children}
    </CustomThemeProvider>
  );
}