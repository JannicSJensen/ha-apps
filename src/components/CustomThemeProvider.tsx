import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ThemeSettings } from '@/lib/types';

// Create context for theme
const ThemeContext = createContext<{
  theme: string;
  toggleTheme: () => void;
}>({
  theme: 'light',
  toggleTheme: () => {},
});

// Custom hook to use the theme
export const useTheme = () => useContext(ThemeContext);

interface CustomThemeProviderProps {
  children: ReactNode;
  settings: ThemeSettings;
}

/**
 * A simple custom theme provider that can be used as a replacement
 * for the ha-component-kit ThemeProvider
 */
export function CustomThemeProvider({ children, settings }: CustomThemeProviderProps) {
  // Initialize theme based on settings or system preference
  const [theme, setTheme] = useState<string>(() => {
    // Check if we should use system preference
    if (settings.theme === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches 
        ? 'dark' 
        : 'light';
    }
    
    return settings.theme || 'light';
  });
  
  // Listen for system theme changes if in auto mode
  useEffect(() => {
    if (settings.theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleChange = (e: MediaQueryListEvent) => {
        setTheme(e.matches ? 'dark' : 'light');
      };
      
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      setTheme(settings.theme || 'light');
    }
  }, [settings.theme]);

  // Apply theme to document
  useEffect(() => {
    // Remove any existing theme classes
    document.documentElement.classList.remove('light', 'dark', 'ha');
    
    // Add current theme class
    document.documentElement.classList.add(theme);
    
    // Set data attribute for CSS targeting
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Function to toggle between light and dark
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}