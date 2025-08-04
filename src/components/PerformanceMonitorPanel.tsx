import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  getProfilerData, 
  getPerformanceSummary, 
  clearProfilerData,
  getMemoryLeakReport,
  clearMemoryTrackingData,
  stopMemoryMonitoring,
  getEffectTrackingReport,
  clearEffectTrackingData,
  getRenderTrackingReport,
  clearRenderTrackingData
} from '../hooks';
import { 
  X, 
  Trash, 
  Eye, 
  EyeSlash, 
  ChartBar,
  Warning,
  Memory,
  Clock
} from '@phosphor-icons/react';

/**
 * Comprehensive performance monitoring panel for development
 */
export function PerformanceMonitorPanel() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'renders' | 'memory' | 'profiler' | 'effects' | 'loops'>('overview');
  
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const performanceSummary = getPerformanceSummary();
  const memoryReport = getMemoryLeakReport();
  const profilerData = getProfilerData();
  const effectReport = getEffectTrackingReport();
  const renderReport = getRenderTrackingReport();

  const handleClearAll = useCallback(() => {
    clearProfilerData();
    clearMemoryTrackingData();
    clearEffectTrackingData();
    clearRenderTrackingData();
  }, []);

  const handleStop = useCallback(() => {
    stopMemoryMonitoring();
    setIsVisible(false);
  }, []);

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setIsVisible(true)}
          className="bg-card shadow-lg border"
        >
          <ChartBar className="h-4 w-4 mr-2" />
          Performance
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 max-h-96 z-50">
      <Card className="p-4 shadow-lg border-2 bg-card/95 backdrop-blur-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Performance Monitor</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
              className="h-6 w-6 p-0"
            >
              <Trash className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsVisible(false)}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 flex-wrap">
          {['overview', 'renders', 'memory', 'profiler', 'effects', 'loops'].map(tab => (
            <Button
              key={tab}
              variant={activeTab === tab ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab(tab as any)}
              className="h-6 text-xs"
            >
              {tab}
            </Button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
          {activeTab === 'overview' && (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total Components:</span>
                <Badge variant={performanceSummary.totalComponents > 50 ? 'destructive' : 'default'}>
                  {performanceSummary.totalComponents}
                </Badge>
              </div>
              
              <div className="flex justify-between">
                <span>Slow Components:</span>
                <Badge variant={performanceSummary.slowComponents.length > 0 ? 'destructive' : 'default'}>
                  {performanceSummary.slowComponents.length}
                </Badge>
              </div>
              
              <div className="flex justify-between">
                <span>Avg Render Time:</span>
                <Badge variant={performanceSummary.averageDuration > 16 ? 'destructive' : 'default'}>
                  {performanceSummary.averageDuration.toFixed(2)}ms
                </Badge>
              </div>

              <div className="flex justify-between">
                <span>Active Components:</span>
                <Badge variant={memoryReport.activeComponentCount > 20 ? 'destructive' : 'default'}>
                  {memoryReport.activeComponentCount}
                </Badge>
              </div>

              <div className="flex justify-between">
                <span>Suspicious:</span>
                <Badge variant={memoryReport.suspiciousComponents.length > 0 ? 'destructive' : 'default'}>
                  {memoryReport.suspiciousComponents.length}
                </Badge>
              </div>

              {memoryReport.memoryInfo && (
                <div className="flex justify-between">
                  <span>Memory:</span>
                  <Badge>
                    {memoryReport.memoryInfo.used}MB / {memoryReport.memoryInfo.limit}MB
                  </Badge>
                </div>
              )}

              <div className="flex justify-between">
                <span>Effects:</span>
                <Badge variant={effectReport.frequentEffects.length > 0 ? 'destructive' : 'default'}>
                  {effectReport.totalEffects}
                </Badge>
              </div>

              <div className="flex justify-between">
                <span>Render Loops:</span>
                <Badge variant={renderReport.blockedComponents > 0 ? 'destructive' : 'default'}>
                  {renderReport.blockedComponents} blocked
                </Badge>
              </div>
            </div>
          )}

          {activeTab === 'effects' && (
            <div className="space-y-2">
              <div className="text-muted-foreground mb-2">
                Total Effects: {effectReport.totalEffects} | 
                Executions: {effectReport.totalExecutions}
              </div>
              {effectReport.frequentEffects.map((effect, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="truncate mr-2">{effect.componentName}.{effect.effectId}</span>
                  <Badge variant={effect.executionCount > 50 ? 'destructive' : 'secondary'}>
                    {effect.executionCount}
                  </Badge>
                </div>
              ))}
              {effectReport.frequentEffects.length === 0 && (
                <p className="text-muted-foreground">No frequent effects detected</p>
              )}
            </div>
          )}

          {activeTab === 'loops' && (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Tracked:</span>
                <span>{renderReport.trackedComponents}</span>
              </div>
              <div className="flex justify-between">
                <span>Blocked:</span>
                <Badge variant={renderReport.blockedComponents > 0 ? 'destructive' : 'default'}>
                  {renderReport.blockedComponents}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>High Render:</span>
                <Badge variant={renderReport.highRenderComponents.length > 0 ? 'destructive' : 'secondary'}>
                  {renderReport.highRenderComponents.length}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Total Renders:</span>
                <span>{renderReport.totalRenders}</span>
              </div>
              
              {renderReport.highRenderComponents.length > 0 && (
                <div className="mt-2 pt-2 border-t">
                  <p className="text-orange-500 font-medium mb-1">High Render Components:</p>
                  {renderReport.highRenderComponents.slice(0, 5).map((comp, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <span className="truncate mr-2">{comp.componentName}</span>
                      <div className="flex gap-1">
                        <Badge variant={comp.isBlocked ? 'destructive' : 'secondary'} className="text-xs">
                          {comp.recentRenders}
                        </Badge>
                        {comp.isBlocked && <Badge variant="destructive" className="text-xs">BLOCKED</Badge>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'renders' && (
            <div className="space-y-2">
              <div className="text-muted-foreground mb-2">Total Renders: {performanceSummary.totalRenders}</div>
              {performanceSummary.slowComponents.map((comp, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="truncate mr-2">{comp.id}</span>
                  <div className="flex items-center gap-1">
                    <Badge variant="secondary" className="text-xs">
                      {comp.renderCount}
                    </Badge>
                    <Badge variant={comp.averageDuration > 16 ? 'destructive' : 'default'} className="text-xs">
                      {comp.averageDuration.toFixed(1)}ms
                    </Badge>
                  </div>
                </div>
              ))}
              {performanceSummary.slowComponents.length === 0 && (
                <p className="text-muted-foreground">No slow components detected</p>
              )}
            </div>
          )}

          {activeTab === 'memory' && (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Active:</span>
                <span>{memoryReport.activeComponentCount}</span>
              </div>
              <div className="flex justify-between">
                <span>History:</span>
                <span>{memoryReport.totalComponentHistory}</span>
              </div>
              
              {memoryReport.suspiciousComponents.length > 0 && (
                <div className="mt-2 pt-2 border-t">
                  <p className="text-red-500 font-medium mb-1">Suspicious Components:</p>
                  {memoryReport.suspiciousComponents.slice(0, 5).map((comp, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <span className="truncate mr-2">{comp.name}</span>
                      <span>{comp.renderCount} renders</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profiler' && (
            <div className="space-y-2">
              <div className="text-muted-foreground mb-2">
                Recent Renders: {profilerData.slice(-10).length}
              </div>
              {profilerData.slice(-10).reverse().map((data, i) => (
                <div key={i} className="flex justify-between items-center text-xs">
                  <span className="truncate mr-2">{data.id}</span>
                  <div className="flex items-center gap-1">
                    <Badge variant={data.phase === 'mount' ? 'default' : 'secondary'} className="text-xs">
                      {data.phase}
                    </Badge>
                    <Badge variant={data.actualDuration > 16 ? 'destructive' : 'default'} className="text-xs">
                      {data.actualDuration.toFixed(1)}ms
                    </Badge>
                  </div>
                </div>
              ))}
              {profilerData.length === 0 && (
                <p className="text-muted-foreground">No profiler data available</p>
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex gap-2 mt-4 pt-2 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            className="flex-1 h-6 text-xs"
          >
            Clear Data
          </Button>
          <Button
            variant="outline" 
            size="sm"
            onClick={handleStop}
            className="flex-1 h-6 text-xs"
          >
            Stop Monitor
          </Button>
        </div>
      </Card>
    </div>
  );
}