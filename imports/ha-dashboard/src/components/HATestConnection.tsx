import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function HATestConnection() {
  const [testResult, setTestResult] = useState<string>('');
  
  const testImport = async () => {
    try {
      const haModule = await import('../lib/ha-wrapper.js');
      console.log('HA Module imported successfully:', haModule);
      setTestResult('✅ Home Assistant module imported successfully');
      
      // Test if we can create auth
      if (haModule.createLongLivedTokenAuth) {
        setTestResult('✅ Home Assistant functions are available');
      }
    } catch (error) {
      console.error('Import test failed:', error);
      setTestResult(`❌ Import failed: ${error.message}`);
    }
  };

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="font-semibold mb-2">Home Assistant Module Test</h3>
      <Button onClick={testImport} className="mb-2">
        Test Import
      </Button>
      {testResult && (
        <div className="text-sm p-2 bg-muted rounded">
          {testResult}
        </div>
      )}
    </div>
  );
}