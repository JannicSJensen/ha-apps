import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ThemeSettings } from '@/lib/types';

// Create context for theme with fallback values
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
 * A robust custom theme provider that safely handles theme switching
 */
export function CustomThemeProvider({ children, settings }: CustomThemeProviderProps) {
  // Initialize theme with fallback handling
  const [theme, setTheme] = useState<string>(() => {
    try {
      // Ensure settings exist and have valid theme
      if (!settings || !settings.theme) {
        console.warn('No theme settings provided, defaulting to light');
        return 'light';
      }

      const validThemes = ['light', 'dark', 'auto'];
      if (!validThemes.includes(settings.theme)) {
        console.warn(`Invalid theme "${settings.theme}", defaulting to light`);
        return 'light';
      }
      
      // Handle auto theme
      if (settings.theme === 'auto') {
        try {
          return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches 
            ? 'dark' 
            : 'light';
        } catch {
          return 'light';
        }
      }
      
      return settings.theme;
    } catch (error) {
      console.error('Error initializing theme:', error);
      return 'light';
    }
  });
  
  // Listen for system theme changes if in auto mode
  useEffect(() => {
    if (!settings || settings.theme !== 'auto') {
      // Update theme when settings change
      if (settings && settings.theme && ['light', 'dark'].includes(settings.theme)) {
        setTheme(settings.theme);
      }
      return;
    }

    try {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleChange = (e: MediaQueryListEvent) => {
        setTheme(e.matches ? 'dark' : 'light');
      };
      
      // Use both addEventListener and addListener for broad compatibility
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
      } else if (mediaQuery.addListener) {
        // Fallback for older browsers
        mediaQuery.addListener(handleChange);
        return () => mediaQuery.removeListener(handleChange);
      }
    } catch (error) {
      console.error('Error setting up theme listener:', error);
    }
  }, [settings?.theme]);

  // Apply theme to document with error handling
  useEffect(() => {
    try {
      if (!document || !document.documentElement) {
        console.warn('Document not available for theme application');
        return;
      }

      // Remove any existing theme classes safely
      const classList = document.documentElement.classList;
      ['light', 'dark', 'ha'].forEach(cls => {
        try {
          classList.remove(cls);
        } catch (e) {
          // Ignore errors removing classes that might not exist
        }
      });
      
      // Add current theme class
      classList.add(theme);
      
      // Set data attribute for CSS targeting
      document.documentElement.setAttribute('data-theme', theme);
      
      console.log(`Theme applied: ${theme}`);
    } catch (error) {
      console.error('Error applying theme:', error);
    }
  }, [theme]);

  // Function to toggle between light and dark
  const toggleTheme = () => {
    try {
      setTheme(prev => {
        const newTheme = prev === 'light' ? 'dark' : 'light';
        console.log(`Theme toggled from ${prev} to ${newTheme}`);
        return newTheme;
      });
    } catch (error) {
      console.error('Error toggling theme:', error);
    }
  };

  const contextValue = {
    theme,
    toggleTheme
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}