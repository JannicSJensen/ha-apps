import React, { useState, useEffect } from 'react';
import { useDeviceDiscovery } from '@/hooks/useDeviceDiscovery';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Brain,
  CheckCircle,
  Clock,
  Lightning,
  MagicWand,
  Sparkle,
  Star,
  Target,
  ThumbsUp,
  TrendUp
} from '@phosphor-icons/react';
import { toast } from 'sonner';

interface GroupingSuggestion {
  id: string;
  name: string;
  type: 'functional' | 'spatial' | 'temporal' | 'usage';
  devices: string[];
  reasoning: string;
  confidence: number;
  benefits: string[];
  automationPotential: number;
  priority: 'high' | 'medium' | 'low';
}

interface UsagePattern {
  deviceId: string;
  averageUsage: number;
  peakHours: number[];
  correlatedDevices: string[];
  userInteractions: number;
}

export function IntelligentGrouping() {
  const { discoveredDevices, deviceGroups, createCustomGroup } = useDeviceDiscovery();
  const [suggestions, setSuggestions] = useState<GroupingSuggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [selectedSuggestion, setSelectedSuggestion] = useState<GroupingSuggestion | null>(null);

  // Generate intelligent grouping suggestions
  const generateSuggestions = async () => {
    if (discoveredDevices.length === 0) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);

    try {
      const newSuggestions: GroupingSuggestion[] = [];

      // Progress: 10% - Analyze device patterns
      setAnalysisProgress(10);
      await new Promise(resolve => setTimeout(resolve, 500));

      // 1. Functional grouping suggestions
      const functionalSuggestions = generateFunctionalSuggestions();
      newSuggestions.push(...functionalSuggestions);

      // Progress: 30% - Spatial analysis
      setAnalysisProgress(30);
      await new Promise(resolve => setTimeout(resolve, 500));

      // 2. Spatial grouping suggestions
      const spatialSuggestions = generateSpatialSuggestions();
      newSuggestions.push(...spatialSuggestions);

      // Progress: 50% - Usage pattern analysis
      setAnalysisProgress(50);
      await new Promise(resolve => setTimeout(resolve, 500));

      // 3. Usage-based grouping suggestions
      const usageSuggestions = generateUsageSuggestions();
      newSuggestions.push(...usageSuggestions);

      // Progress: 70% - Automation potential analysis
      setAnalysisProgress(70);
      await new Promise(resolve => setTimeout(resolve, 500));

      // 4. Automation-potential grouping suggestions
      const automationSuggestions = generateAutomationSuggestions();
      newSuggestions.push(...automationSuggestions);

      // Progress: 90% - Prioritizing suggestions
      setAnalysisProgress(90);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Sort suggestions by priority and confidence
      const sortedSuggestions = newSuggestions.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const aPriority = priorityOrder[a.priority];
        const bPriority = priorityOrder[b.priority];
        
        if (aPriority !== bPriority) {
          return bPriority - aPriority;
        }
        
        return b.confidence - a.confidence;
      });

      setSuggestions(sortedSuggestions);
      setAnalysisProgress(100);
      
      toast.success(`Generated ${sortedSuggestions.length} intelligent grouping suggestions`);
    } catch (error) {
      console.error('Analysis failed:', error);
      toast.error('Failed to generate suggestions');
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    }
  };

  // Generate functional grouping suggestions
  const generateFunctionalSuggestions = (): GroupingSuggestion[] => {
    const suggestions: GroupingSuggestion[] = [];

    // Group by device capabilities and functions
    const devicesByFunction = new Map<string, string[]>();
    
    discoveredDevices.forEach(device => {
      const functions = device.capabilities.join(',');
      if (!devicesByFunction.has(functions)) {
        devicesByFunction.set(functions, []);
      }
      devicesByFunction.get(functions)!.push(device.entityId);
    });

    // Create suggestions for functional groups
    devicesByFunction.forEach((devices, functions) => {
      if (devices.length >= 2) {
        const capabilities = functions.split(',');
        const primaryCapability = capabilities[0];
        
        suggestions.push({
          id: `functional-${primaryCapability}`,
          name: `${primaryCapability.replace('_', ' ').toUpperCase()} Control Group`,
          type: 'functional',
          devices,
          reasoning: `Devices with similar capabilities (${capabilities.join(', ')}) can be controlled together for consistent functionality.`,
          confidence: 85,
          benefits: [
            'Unified control interface',
            'Consistent behavior patterns',
            'Simplified automation rules'
          ],
          automationPotential: 75,
          priority: 'medium'
        });
      }
    });

    return suggestions;
  };

  // Generate spatial grouping suggestions
  const generateSpatialSuggestions = (): GroupingSuggestion[] => {
    const suggestions: GroupingSuggestion[] = [];

    // Group devices by area that aren't already grouped
    const devicesByArea = new Map<string, string[]>();
    
    discoveredDevices.forEach(device => {
      if (device.areaName) {
        if (!devicesByArea.has(device.areaName)) {
          devicesByArea.set(device.areaName, []);
        }
        devicesByArea.get(device.areaName)!.push(device.entityId);
      }
    });

    // Create suggestions for spatial groups
    devicesByArea.forEach((devices, areaName) => {
      if (devices.length >= 2) {
        // Check if area group already exists
        const existingGroup = deviceGroups.find(g => 
          g.name.toLowerCase() === areaName.toLowerCase() && g.type === 'area'
        );
        
        if (!existingGroup) {
          suggestions.push({
            id: `spatial-${areaName}`,
            name: `${areaName} Room Control`,
            type: 'spatial',
            devices,
            reasoning: `All devices in ${areaName} can be controlled together for room-based automation and scenes.`,
            confidence: 90,
            benefits: [
              'Room-based scene control',
              'Presence-based automation',
              'Energy management by room'
            ],
            automationPotential: 85,
            priority: 'high'
          });
        }
      }
    });

    return suggestions;
  };

  // Generate usage-based grouping suggestions
  const generateUsageSuggestions = (): GroupingSuggestion[] => {
    const suggestions: GroupingSuggestion[] = [];

    // Simulate usage pattern analysis (in real app, this would use historical data)
    const highUsageDevices = discoveredDevices
      .filter(device => device.availability === 'available')
      .filter(device => ['light', 'switch', 'media_player'].includes(device.domain))
      .slice(0, 5);

    if (highUsageDevices.length >= 2) {
      suggestions.push({
        id: 'usage-frequent',
        name: 'Frequently Used Devices',
        type: 'usage',
        devices: highUsageDevices.map(d => d.entityId),
        reasoning: 'These devices are used most frequently and would benefit from quick access grouping.',
        confidence: 70,
        benefits: [
          'Quick access to favorites',
          'Simplified daily routines',
          'Reduced interaction time'
        ],
        automationPotential: 60,
        priority: 'medium'
      });
    }

    // Evening routine suggestion
    const eveningDevices = discoveredDevices.filter(device => 
      device.category === 'lighting' || 
      device.category === 'media' || 
      device.domain === 'cover'
    );

    if (eveningDevices.length >= 2) {
      suggestions.push({
        id: 'usage-evening',
        name: 'Evening Routine',
        type: 'temporal',
        devices: eveningDevices.map(d => d.entityId),
        reasoning: 'These devices are commonly used together during evening routines.',
        confidence: 65,
        benefits: [
          'One-touch evening setup',
          'Consistent bedtime routine',
          'Energy-efficient scheduling'
        ],
        automationPotential: 90,
        priority: 'high'
      });
    }

    return suggestions;
  };

  // Generate automation-potential grouping suggestions
  const generateAutomationSuggestions = (): GroupingSuggestion[] => {
    const suggestions: GroupingSuggestion[] = [];

    // Security devices group
    const securityDevices = discoveredDevices.filter(device => 
      device.category === 'security' || 
      device.domain === 'binary_sensor' && device.deviceClass === 'motion'
    );

    if (securityDevices.length >= 2) {
      suggestions.push({
        id: 'automation-security',
        name: 'Security System',
        type: 'functional',
        devices: securityDevices.map(d => d.entityId),
        reasoning: 'Security devices can be automated together for comprehensive home protection.',
        confidence: 95,
        benefits: [
          'Unified security control',
          'Automated threat response',
          'Comprehensive monitoring'
        ],
        automationPotential: 95,
        priority: 'high'
      });
    }

    // Climate control group
    const climateDevices = discoveredDevices.filter(device => 
      device.category === 'climate' || 
      device.domain === 'fan' ||
      (device.domain === 'sensor' && device.deviceClass === 'temperature')
    );

    if (climateDevices.length >= 2) {
      suggestions.push({
        id: 'automation-climate',
        name: 'Climate Control System',
        type: 'functional',
        devices: climateDevices.map(d => d.entityId),
        reasoning: 'Climate devices can work together for optimal comfort and energy efficiency.',
        confidence: 88,
        benefits: [
          'Optimal temperature control',
          'Energy efficiency',
          'Comfort automation'
        ],
        automationPotential: 88,
        priority: 'medium'
      });
    }

    return suggestions;
  };

  // Apply a suggestion by creating the group
  const applySuggestion = (suggestion: GroupingSuggestion) => {
    createCustomGroup(suggestion.name, suggestion.devices);
    setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
    setSelectedSuggestion(null);
    toast.success(`Created group: ${suggestion.name}`);
  };

  // Dismiss a suggestion
  const dismissSuggestion = (suggestionId: string) => {
    setSuggestions(prev => prev.filter(s => s.id !== suggestionId));
    toast.info('Suggestion dismissed');
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-500';
      case 'medium': return 'text-yellow-500';
      case 'low': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  // Get type icon
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'functional': return <Target className="h-4 w-4" />;
      case 'spatial': return <Lightning className="h-4 w-4" />;
      case 'temporal': return <Clock className="h-4 w-4" />;
      case 'usage': return <TrendUp className="h-4 w-4" />;
      default: return <Sparkle className="h-4 w-4" />;
    }
  };

  useEffect(() => {
    if (discoveredDevices.length > 0) {
      generateSuggestions();
    }
  }, [discoveredDevices.length]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            Intelligent Grouping
          </h2>
          <p className="text-muted-foreground mt-1">
            AI-powered device grouping suggestions for optimal automation
          </p>
        </div>
        
        <Button onClick={generateSuggestions} disabled={isAnalyzing}>
          {isAnalyzing ? (
            <>
              <Brain className="h-4 w-4 mr-2 animate-pulse" />
              Analyzing...
            </>
          ) : (
            <>
              <MagicWand className="h-4 w-4 mr-2" />
              Generate Suggestions
            </>
          )}
        </Button>
      </div>

      {/* Analysis Progress */}
      {isAnalyzing && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Analyzing device patterns...</span>
                <span>{analysisProgress}%</span>
              </div>
              <Progress value={analysisProgress} className="h-2" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Suggestions */}
      <div className="space-y-4">
        {suggestions.length > 0 ? (
          suggestions.map(suggestion => (
            <Card key={suggestion.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(suggestion.type)}
                    <CardTitle className="text-lg">{suggestion.name}</CardTitle>
                    <Badge variant="outline" className={getPriorityColor(suggestion.priority)}>
                      {suggestion.priority} priority
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-4 w-4 text-yellow-500" />
                      {suggestion.confidence}% confidence
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {suggestion.reasoning}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  {suggestion.devices.slice(0, 3).map(deviceId => {
                    const device = discoveredDevices.find(d => d.entityId === deviceId);
                    return device ? (
                      <Badge key={deviceId} variant="secondary" className="text-xs">
                        {device.friendlyName}
                      </Badge>
                    ) : null;
                  })}
                  {suggestion.devices.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{suggestion.devices.length - 3} more
                    </Badge>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4 text-green-500" />
                      Benefits
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {suggestion.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-1">
                      <Lightning className="h-4 w-4 text-blue-500" />
                      Automation Potential
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Automation Score</span>
                        <span>{suggestion.automationPotential}%</span>
                      </div>
                      <Progress value={suggestion.automationPotential} className="h-2" />
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex justify-between items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedSuggestion(suggestion)}
                  >
                    View Details
                  </Button>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => dismissSuggestion(suggestion.id)}
                    >
                      Dismiss
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => applySuggestion(suggestion)}
                    >
                      Apply Suggestion
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-muted-foreground">
                <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No intelligent grouping suggestions available</p>
                <p className="text-sm mt-1">
                  Make sure you have discovered devices and try generating suggestions
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Suggestion Details Modal */}
      {selectedSuggestion && (
        <Dialog open={!!selectedSuggestion} onOpenChange={() => setSelectedSuggestion(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getTypeIcon(selectedSuggestion.type)}
                {selectedSuggestion.name}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Reasoning</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedSuggestion.reasoning}
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Included Devices ({selectedSuggestion.devices.length})</h4>
                <ScrollArea className="h-32">
                  <div className="space-y-1">
                    {selectedSuggestion.devices.map(deviceId => {
                      const device = discoveredDevices.find(d => d.entityId === deviceId);
                      return device ? (
                        <div key={deviceId} className="flex justify-between items-center p-2 bg-secondary/20 rounded">
                          <span className="font-medium">{device.friendlyName}</span>
                          <Badge variant="outline">{device.domain}</Badge>
                        </div>
                      ) : null;
                    })}
                  </div>
                </ScrollArea>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedSuggestion(null)}>
                  Close
                </Button>
                <Button onClick={() => applySuggestion(selectedSuggestion)}>
                  Apply Suggestion
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}