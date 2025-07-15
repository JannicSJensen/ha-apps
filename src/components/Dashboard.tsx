import { useState, useEffect, useRef, useCallback } from "react";

interface DashboardProps {
  activeSection: string;
}

export function Dashboard({ activeSection }: DashboardProps) {
  const [loading, setLoading] = useState(false);
  
  // Simple test to see if the dashboard loads
  if (activeSection === "settings") {
    return (
      <div className="p-4">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p>Settings page content</p>
      </div>
    );
  }
  
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Dashboard - {activeSection}</h1>
      <p>Dashboard content for {activeSection}</p>
      <div className="mt-4 p-4 bg-muted rounded-lg">
        <p>This is a simplified dashboard to test loading.</p>
      </div>
    </div>
  );
}