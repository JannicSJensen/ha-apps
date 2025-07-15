import { ReactNode, useEffect, useState } from "react";
import { ThemeSettings } from "@/lib/types";
import { toast } from "sonner";
import { CustomThemeProvider } from "./CustomThemeProvider";

// Try to import ha-component-kit ThemeProvider
let HAThemeProvider: any = null;
try {
  const haKit = require('ha-component-kit');
  HAThemeProvider = haKit.ThemeProvider;
} catch (e) {
  console.log('ha-component-kit not available, using custom theme provider');
}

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
  // Always use our custom theme provider for now to avoid white screen issues
  return (
    <CustomThemeProvider settings={settings}>
      {children}
    </CustomThemeProvider>
  );
}