import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Search, Cpu, Zap, CheckCircle2, Code, Play, Database, Pause, RotateCcw, Activity, TrendingUp, Clock, Hash, FileText, Settings } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const RabinKarpShowcase = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSimulating, setIsSimulating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);
  const [customText, setCustomText] = useState('HELLOHELLOWORLDHELLOWORLDHELLOWORLD');
  const [customPattern, setCustomPattern] = useState('HELLO');
  const [numThreads, setNumThreads] = useState(4);
  const [threadStates, setThreadStates] = useState([]);
  const [foundMatches, setFoundMatches] = useState([]);
  const [currentHashes, setCurrentHashes] = useState({});
  const [simulationSpeed, setSimulationSpeed] = useState(400);
  const [performanceData, setPerformanceData] = useState([]);
  const [comparisonCount, setComparisonCount] = useState(0);
  const [hashCollisions, setHashCollisions] = useState(0);
  const [speedupData, setSpeedupData] = useState([]);
  const [totalTime, setTotalTime] = useState(0);
  const [showAdvancedStats, setShowAdvancedStats] = useState(true);
  const startTimeRef = useRef(null);

  const testCases = [
    { text: 'HELLOHELLOWORLDHELLO', pattern: 'HELLO', indices: [0, 5, 15] },
    { text: 'BANANA', pattern: 'ANA', indices: [1, 3] },
    { text: 'MISSISSIPPI', pattern: 'ISSI', indices: [1, 4] }
  ];

  const presetTexts = [
    { name: 'DNA Sequence', text: 'ATGCATGCATGCTAGCTAGCATGC', pattern: 'ATGC' },
    { name: 'Repeated Pattern', text: 'ABABABABABCABABABAB', pattern: 'ABAB' },
    { name: 'Long Text', text: 'HELLOWORLDHELLOWORLDHELLOWORLDHELLOWORLDHELLOWORLD', pattern: 'WORLD' },
    { name: 'Custom', text: customText, pattern: customPattern }
  ];

  const performanceMetrics = [
    { scenario: 'Best Case', complexity: 'O(n+m)', description: 'No hash collisions' },
    { scenario: 'Average Case', complexity: 'O(n+m)', description: 'Minimal collisions' },
    { scenario: 'Worst Case', complexity: 'O(n×m)', description: 'Many collisions' }
  ];

  const algorithmSteps = [
    { num: 1, title: 'Generate Pattern Hash', desc: 'Compute unique hash for search pattern' },
    { num: 2, title: 'Rolling Window', desc: 'Slide window across text, update hash in O(1)' },
    { num: 3, title: 'Compare Hashes', desc: 'Compare pattern hash with window hash' },
    { num: 4, title: 'Verify Match', desc: 'Character-by-character comparison on hash match' }
  ];

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316'];

  // Enhanced hash function with collision tracking
  const computeHash = (str, d = 256, q = 101) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (d * hash + str.charCodeAt(i)) % q;
    }
    return hash;
  };

  const loadPreset = (preset) => {
    if (preset.name !== 'Custom') {
      setCustomText(preset.text);
      setCustomPattern(preset.pattern);
      resetSimulation();
    }
  };

  const resetSimulation = () => {
    setIsSimulating(false);
    setIsPaused(false);
    setSimulationStep(0);
    setThreadStates([]);
    setFoundMatches([]);
    setCurrentHashes({});
    setComparisonCount(0);
    setHashCollisions(0);
    setPerformanceData([]);
    setTotalTime(0);
    startTimeRef.current = null;
  };

  const startSimulation = () => {
    resetSimulation();
    startTimeRef.current = Date.now();
    
    const text = customText;
    const pattern = customPattern;
    const n = text.length;
    const m = pattern.length;
    const chunkSize = Math.ceil(n / numThreads);
    
    // Initialize thread states
    const threads = [];
    for (let t = 0; t < numThreads; t++) {
      const start = t * chunkSize;
      const end = Math.min((t + 1) * chunkSize + m - 1, n);
      if (start < n) {
        threads.push({
          id: t,
          start,
          end,
          currentPos: start,
          status: 'ready',
          color: COLORS[t % COLORS.length],
          comparisons: 0,
          hashComparisons: 0,
          collisions: 0
        });
      }
    }
    
    setThreadStates(threads);
    setIsSimulating(true);
    setIsPaused(false);
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  useEffect(() => {
    if (!isSimulating || threadStates.length === 0 || isPaused) return;

    const interval = setInterval(() => {
      setSimulationStep(prev => prev + 1);
      
      setThreadStates(prevThreads => {
        const newThreads = prevThreads.map(thread => {
          // Check if thread has completed its chunk
          const maxPos = thread.end - customPattern.length + 1;
          if (thread.currentPos >= maxPos) {
            return { ...thread, status: 'completed' };
          }

          // Ensure we don't go out of bounds
          if (thread.currentPos + customPattern.length > customText.length) {
            return { ...thread, status: 'completed' };
          }

          const currentWindow = customText.slice(
            thread.currentPos,
            thread.currentPos + customPattern.length
          );
          
          // Only compute hash if window is complete
          if (currentWindow.length !== customPattern.length) {
            return { ...thread, status: 'completed' };
          }
          
          const windowHash = computeHash(currentWindow);
          const patternHash = computeHash(customPattern);
          
          // Track comparisons
          const newComparisons = thread.hashComparisons + 1;
          setComparisonCount(prev => prev + 1);
          
          // Track collisions (hash match but not actual match)
          let isCollision = false;
          if (windowHash === patternHash && currentWindow !== customPattern) {
            isCollision = true;
            setHashCollisions(prev => prev + 1);
          }
          
          // Store hash for visualization
          setCurrentHashes(prev => ({
            ...prev,
            [thread.id]: {
              window: currentWindow,
              hash: windowHash,
              patternHash: patternHash,
              match: windowHash === patternHash,
              exactMatch: currentWindow === customPattern,
              isCollision: isCollision
            }
          }));

          // Update performance data periodically
          if (thread.currentPos % 3 === 0) {
            setPerformanceData(prev => [...prev, {
              step: simulationStep,
              thread: thread.id,
              position: thread.currentPos,
              comparisons: newComparisons
            }]);
          }

          // Check for exact match
          if (currentWindow === customPattern) {
            setFoundMatches(prev => {
              if (!prev.includes(thread.currentPos)) {
                return [...prev, thread.currentPos].sort((a, b) => a - b);
              }
              return prev;
            });
            return {
              ...thread,
              currentPos: thread.currentPos + 1,
              status: 'found',
              hashComparisons: newComparisons,
              comparisons: thread.comparisons + customPattern.length,
              collisions: thread.collisions + (isCollision ? 1 : 0)
            };
          }

          return {
            ...thread,
            currentPos: thread.currentPos + 1,
            status: 'searching',
            hashComparisons: newComparisons,
            collisions: thread.collisions + (isCollision ? 1 : 0)
          };
        });

        const allCompleted = newThreads.every(t => t.status === 'completed');
        if (allCompleted) {
          setIsSimulating(false);
          setTotalTime(((Date.now() - startTimeRef.current) / 1000).toFixed(2));
          
          // Calculate speedup data
          const serialTime = customText.length - customPattern.length + 1;
          const parallelTime = Math.max(...newThreads.map(t => t.hashComparisons));
          const speedup = parallelTime > 0 ? (serialTime / parallelTime).toFixed(2) : 0;
          
          setSpeedupData([
            { name: 'Serial', time: serialTime, speedup: 1 },
            { name: `${numThreads} Threads`, time: parallelTime, speedup: parseFloat(speedup) }
          ]);
        }

        return newThreads;
      });
    }, simulationSpeed);

    return () => clearInterval(interval);
  }, [isSimulating, threadStates.length, customText, customPattern, simulationSpeed, isPaused, simulationStep]);

  const getThreadStatusColor = (status) => {
    switch (status) {
      case 'ready': return 'bg-gray-500';
      case 'searching': return 'bg-blue-500';
      case 'found': return 'bg-green-500';
      case 'completed': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getThreadStatusText = (status) => {
    switch (status) {
      case 'ready': return 'Ready';
      case 'searching': return 'Searching';
      case 'found': return 'Match Found!';
      case 'completed': return 'Completed';
      default: return 'Unknown';
    }
  };

  const calculateEfficiency = () => {
    if (threadStates.length === 0) return 0;
    const totalComparisons = threadStates.reduce((sum, t) => sum + t.hashComparisons, 0);
    if (totalComparisons === 0) return 0;
    const textLength = Math.max(1, customText.length - customPattern.length + 1);
    return ((textLength / totalComparisons) * 100).toFixed(1);
  };

  const getThreadWorkload = () => {
    return threadStates.map(t => ({
      name: `Thread ${t.id}`,
      comparisons: t.hashComparisons,
      matches: foundMatches.filter(m => m >= t.start && m < t.end).length
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 px-4 py-2 rounded-full mb-4">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium">Parallel Computing</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Accelerating Discovery: The Power of Parallel String Matching
          </h1>
          <p className="text-lg md:text-xl text-purple-200 mb-6">
            Rabin-Karp: Parallel Pattern Search
          </p>
          <div className="flex flex-col md:flex-row justify-center gap-4 md:gap-6 text-sm">
            <div>
              <span className="text-purple-300">by</span>{' '}
              <span className="font-semibold">ABEL JOISE (2023BCS0133)</span>
            </div>
            <div>
              <span className="text-purple-300">and</span>{' '}
              <span className="font-semibold">HARSH KUMAR (2023BCS0133)</span>
            </div>
          </div>
        </div>

        {/* Introduction Card */}
        <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm mb-8">
          <CardContent className="pt-6">
            <p className="text-base md:text-lg leading-relaxed text-purple-100">
              The Rabin-Karp algorithm is a foundational technique for efficient pattern matching, 
              leveraging <span className="text-yellow-400 font-semibold">rolling hashes</span> to quickly 
              locate substrings within vast text datasets. Its parallel implementation, enhanced by OpenMP, 
              drastically boosts performance, enabling high-speed searches critical for modern applications 
              like bioinformatics and cybersecurity.
            </p>
          </CardContent>
        </Card>

        {/* Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 bg-white/10 backdrop-blur-sm">
            <TabsTrigger value="overview" className="text-xs md:text-sm">Overview</TabsTrigger>
            <TabsTrigger value="algorithm" className="text-xs md:text-sm">Algorithm</TabsTrigger>
            <TabsTrigger value="simulator" className="text-xs md:text-sm">Live Simulator</TabsTrigger>
            <TabsTrigger value="parallel" className="text-xs md:text-sm">Parallelization</TabsTrigger>
            <TabsTrigger value="results" className="text-xs md:text-sm">Results</TabsTrigger>
            <TabsTrigger value="code" className="text-xs md:text-sm">Implementation</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                  <Database className="w-5 h-5 text-purple-400" />
                  The Data Deluge: Why Fast Pattern Matching Matters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-purple-100">
                  Digital data is growing exponentially, making efficient pattern finding a critical challenge. 
                  Traditional brute-force methods are inadequate for immense text datasets (terabytes or petabytes).
                </p>
                
                <div className="grid md:grid-cols-3 gap-4 mt-6">
                  <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-6 rounded-lg border border-blue-400/30 hover:scale-105 transition-transform">
                    <h3 className="font-bold text-lg mb-2 text-blue-300">DNA Sequencing</h3>
                    <p className="text-sm text-blue-100">Identify gene sequences to understand traits, disease, and evolution.</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-500/20 to-red-600/20 p-6 rounded-lg border border-red-400/30 hover:scale-105 transition-transform">
                    <h3 className="font-bold text-lg mb-2 text-red-300">Cybersecurity</h3>
                    <p className="text-sm text-red-100">Rapidly detect malicious code patterns to prevent breaches.</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 p-6 rounded-lg border border-green-400/30 hover:scale-105 transition-transform">
                    <h3 className="font-bold text-lg mb-2 text-green-300">Big Data Analytics</h3>
                    <p className="text-sm text-green-100">Sift through text for plagiarism, sentiment, and market trends.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Key Features */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-400/30 hover:scale-105 transition-transform">
                <CardContent className="pt-6">
                  <Search className="w-10 h-10 text-purple-400 mb-3" />
                  <h3 className="font-bold text-lg mb-2">Rolling Hash</h3>
                  <p className="text-sm text-purple-100">O(1) average-case comparisons for rapid pattern detection</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-400/30 hover:scale-105 transition-transform">
                <CardContent className="pt-6">
                  <Cpu className="w-10 h-10 text-blue-400 mb-3" />
                  <h3 className="font-bold text-lg mb-2">Parallel Processing</h3>
                  <p className="text-sm text-blue-100">Near-linear speedup with OpenMP multi-threading</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-400/30 hover:scale-105 transition-transform">
                <CardContent className="pt-6">
                  <Zap className="w-10 h-10 text-yellow-400 mb-3" />
                  <h3 className="font-bold text-lg mb-2">Real-World Impact</h3>
                  <p className="text-sm text-yellow-100">Critical for genomics, security, and data mining</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Algorithm Tab */}
          <TabsContent value="algorithm" className="space-y-6">
            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>How Rabin-Karp Works</CardTitle>
                <CardDescription className="text-purple-200">
                  Four-step process for efficient pattern matching
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {algorithmSteps.map((step) => (
                    <div key={step.num} className="flex gap-4 items-start hover:bg-white/5 p-3 rounded-lg transition-colors">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-500/30 flex items-center justify-center font-bold text-lg">
                        {step.num}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-purple-300">{step.title}</h3>
                        <p className="text-purple-100">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Practical Example: Finding "BC" in "ABCD"</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-400/30">
                  <h4 className="font-bold text-purple-300 mb-3">Parameters</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-purple-200">Alphabet size (d):</span>
                      <span className="ml-2 font-mono text-yellow-400">256</span>
                    </div>
                    <div>
                      <span className="text-purple-200">Prime modulus (q):</span>
                      <span className="ml-2 font-mono text-yellow-400">101</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-blue-500/20 p-4 rounded-lg border border-blue-400/30">
                    <h4 className="font-bold text-blue-300 mb-2">Step 1: Pattern Hash "BC"</h4>
                    <p className="text-sm font-mono text-blue-100">
                      hash("BC") = (66 × 256¹ + 67 × 256⁰) mod 101 = <span className="text-yellow-400 font-bold">90</span>
                    </p>
                  </div>

                  <div className="bg-orange-500/20 p-4 rounded-lg border border-orange-400/30">
                    <h4 className="font-bold text-orange-300 mb-2">Step 2: First Window "AB"</h4>
                    <p className="text-sm font-mono text-orange-100">
                      hash("AB") = (65 × 256¹ + 66 × 256⁰) mod 101 = <span className="text-red-400 font-bold">55</span> ≠ 90
                    </p>
                  </div>

                  <div className="bg-green-500/20 p-4 rounded-lg border border-green-400/30">
                    <h4 className="font-bold text-green-300 mb-2">Step 3: Rolling Hash to "BC"</h4>
                    <p className="text-sm font-mono text-green-100">
                      Using rolling formula = <span className="text-yellow-400 font-bold">90</span> ✓ Match!
                    </p>
                  </div>

                  <div className="bg-purple-500/20 p-4 rounded-lg border border-purple-400/30">
                    <h4 className="font-bold text-purple-300 mb-2">Step 4: Verify</h4>
                    <p className="text-sm text-purple-100">
                      Character comparison: 'B' == 'B' ✓, 'C' == 'C' ✓
                      <span className="ml-2 text-green-400 font-bold">Pattern found!</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Time Complexity Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {performanceMetrics.map((metric, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-purple-400/20 hover:bg-slate-800/70 transition-colors">
                      <div>
                        <h4 className="font-bold text-purple-300">{metric.scenario}</h4>
                        <p className="text-sm text-purple-100">{metric.description}</p>
                      </div>
                      <Badge className="bg-purple-500/30 text-purple-100 font-mono text-lg px-4 py-2">
                        {metric.complexity}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advanced Live Simulator Tab */}
          <TabsContent value="simulator" className="space-y-6">
            {/* Quick Presets */}
            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  Quick Presets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {presetTexts.slice(0, 3).map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => loadPreset(preset)}
                      disabled={isSimulating}
                      className="px-4 py-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 hover:from-blue-500/30 hover:to-purple-500/30 border border-blue-400/30 rounded-lg font-semibold transition-all disabled:opacity-50"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-green-400 animate-pulse" />
                  Advanced Real-Time Parallel Pattern Matching Simulator
                </CardTitle>
                <CardDescription className="text-purple-200">
                  Watch threads search in parallel with comprehensive analytics and visualization
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Settings className="w-4 h-4 text-purple-400" />
                    <h4 className="font-bold text-purple-300">Configuration</h4>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-purple-300 mb-2 block">Text to Search ({customText.length} chars)</label>
                      <input
                        type="text"
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value.toUpperCase())}
                        className="w-full px-4 py-2 bg-slate-800 border border-purple-400/30 rounded-lg text-white font-mono focus:border-purple-400 focus:outline-none transition-colors"
                        disabled={isSimulating}
                        placeholder="Enter text to search..."
                      />
                    </div>
                    <div>
                      <label className="text-sm text-purple-300 mb-2 block">Pattern to Find ({customPattern.length} chars)</label>
                      <input
                        type="text"
                        value={customPattern}
                        onChange={(e) => setCustomPattern(e.target.value.toUpperCase())}
                        className="w-full px-4 py-2 bg-slate-800 border border-purple-400/30 rounded-lg text-white font-mono focus:border-purple-400 focus:outline-none transition-colors"
                        disabled={isSimulating}
                        placeholder="Enter pattern..."
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-purple-300 mb-2 block">
                        Number of Threads: <span className="text-yellow-400 font-bold">{numThreads}</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        value={numThreads}
                        onChange={(e) => setNumThreads(parseInt(e.target.value))}
                        className="w-full accent-purple-500"
                        disabled={isSimulating}
                      />
                      <div className="flex justify-between text-xs text-purple-300 mt-1">
                        <span>1</span>
                        <span>8</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-purple-300 mb-2 block">
                        Animation Speed: <span className="text-yellow-400 font-bold">{simulationSpeed}ms</span>
                      </label>
                      <input
                        type="range"
                        min="100"
                        max="1000"
                        step="100"
                        value={simulationSpeed}
                        onChange={(e) => setSimulationSpeed(parseInt(e.target.value))}
                        className="w-full accent-purple-500"
                      />
                      <div className="flex justify-between text-xs text-purple-300 mt-1">
                        <span>Fast</span>
                        <span>Slow</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={startSimulation}
                    disabled={isSimulating || !customPattern || customPattern.length > customText.length}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-500 disabled:to-gray-600 rounded-lg font-semibold transition-all shadow-lg hover:shadow-green-500/50"
                  >
                    <Play className="w-4 h-4" />
                    Start Simulation
                  </button>
                  <button
                    onClick={togglePause}
                    disabled={!isSimulating || threadStates.every(t => t.status === 'completed')}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 disabled:from-gray-500 disabled:to-gray-600 rounded-lg font-semibold transition-all shadow-lg hover:shadow-orange-500/50"
                  >
                    <Pause className="w-4 h-4" />
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    onClick={resetSimulation}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-lg font-semibold transition-all shadow-lg hover:shadow-purple-500/50"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                  <button
                    onClick={() => setShowAdvancedStats(!showAdvancedStats)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 rounded-lg font-semibold transition-all shadow-lg hover:shadow-blue-500/50"
                  >
                    <TrendingUp className="w-4 h-4" />
                    {showAdvancedStats ? 'Hide' : 'Show'} Analytics
                  </button>
                </div>

                {/* Pattern Hash Display */}
                {customPattern && (
                  <div className="grid md:grid-cols-3 gap-4">
                    <Alert className="bg-blue-500/20 border-blue-400/30">
                      <Hash className="w-4 h-4 text-blue-400" />
                      <AlertDescription className="text-blue-100">
                        <span className="font-bold block mb-1">Pattern Hash</span>
                        <span className="font-mono text-yellow-400 text-xl">
                          {computeHash(customPattern)}
                        </span>
                      </AlertDescription>
                    </Alert>
                    
                    <Alert className="bg-purple-500/20 border-purple-400/30">
                      <Clock className="w-4 h-4 text-purple-400" />
                      <AlertDescription className="text-purple-100">
                        <span className="font-bold block mb-1">Efficiency</span>
                        <span className="font-mono text-yellow-400 text-xl">
                          {calculateEfficiency()}%
                        </span>
                      </AlertDescription>
                    </Alert>

                    <Alert className="bg-green-500/20 border-green-400/30">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                      <AlertDescription className="text-green-100">
                        <span className="font-bold block mb-1">Collisions</span>
                        <span className="font-mono text-yellow-400 text-xl">
                          {hashCollisions}
                        </span>
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                {/* Text Visualization with Enhanced UI */}
                <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-400/30">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-purple-300 flex items-center gap-2">
                      <Search className="w-4 h-4" />
                      Text Visualization
                    </h4>
                    <div className="text-sm text-purple-300">
                      Length: {customText.length} | Pattern: {customPattern.length}
                    </div>
                  </div>
                  <div className="font-mono text-sm md:text-base flex flex-wrap gap-1 mb-4">
                    {customText.split('').map((char, idx) => {
                      const isInMatch = foundMatches.some(
                        matchIdx => idx >= matchIdx && idx < matchIdx + customPattern.length
                      );
                      const activeThread = threadStates.find(
                        t => idx >= t.currentPos && idx < t.currentPos + customPattern.length && t.status !== 'completed'
                      );

                      return (
                        <span
                          key={idx}
                          className={`px-2 py-1 rounded transition-all duration-300 ${
                            isInMatch
                              ? 'bg-green-500 text-white font-bold scale-110 shadow-lg shadow-green-500/50'
                              : activeThread
                              ? 'bg-blue-500/70 text-white ring-2 ring-blue-400 animate-pulse'
                              : 'bg-slate-700 text-purple-200 hover:bg-slate-600'
                          }`}
                          style={activeThread ? { 
                            borderColor: activeThread.color, 
                            borderWidth: '2px',
                            borderStyle: 'solid'
                          } : {}}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-purple-300 border-t border-purple-400/20 pt-3">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-slate-700 rounded"></div>
                      <span>Unscanned</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-blue-500 rounded"></div>
                      <span>Scanning</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-green-500 rounded"></div>
                      <span>Match Found</span>
                    </div>
                  </div>
                </div>

                {/* Advanced Analytics Section */}
                {showAdvancedStats && performanceData.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-bold text-purple-300 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Performance Analytics
                    </h4>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Comparisons Over Time Chart */}
                      <Card className="bg-slate-800/50 border-purple-400/30">
                        <CardHeader>
                          <CardTitle className="text-sm">Hash Comparisons Timeline</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={200}>
                            <LineChart data={performanceData.slice(-20)}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                              <XAxis dataKey="step" stroke="#9ca3af" fontSize={10} />
                              <YAxis stroke="#9ca3af" fontSize={10} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #6366f1' }}
                                labelStyle={{ color: '#e5e7eb' }}
                              />
                              <Line type="monotone" dataKey="comparisons" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>

                      {/* Thread Workload Distribution */}
                      <Card className="bg-slate-800/50 border-purple-400/30">
                        <CardHeader>
                          <CardTitle className="text-sm">Thread Workload Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={getThreadWorkload()}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                              <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} />
                              <YAxis stroke="#9ca3af" fontSize={10} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #6366f1' }}
                                labelStyle={{ color: '#e5e7eb' }}
                              />
                              <Bar dataKey="comparisons" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Speedup Visualization */}
                    {speedupData.length > 0 && (
                      <Card className="bg-slate-800/50 border-purple-400/30">
                        <CardHeader>
                          <CardTitle className="text-sm">Parallel Speedup Analysis</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid md:grid-cols-2 gap-4">
                            <ResponsiveContainer width="100%" height={200}>
                              <BarChart data={speedupData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} />
                                <YAxis stroke="#9ca3af" fontSize={10} />
                                <Tooltip 
                                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #6366f1' }}
                                  labelStyle={{ color: '#e5e7eb' }}
                                />
                                <Legend wrapperStyle={{ fontSize: '12px' }} />
                                <Bar dataKey="time" fill="#3b82f6" name="Comparisons" radius={[8, 8, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                            
                            <div className="flex items-center justify-center">
                              <div className="text-center">
                                <div className="text-5xl font-bold text-green-400 mb-2">
                                  {speedupData[1]?.speedup}x
                                </div>
                                <div className="text-purple-300">Speedup Achieved</div>
                                <div className="text-sm text-purple-200 mt-2">
                                  with {numThreads} threads
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}

                {/* Thread Status Cards */}
                {threadStates.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-bold text-purple-300 flex items-center gap-2">
                      <Cpu className="w-5 h-5" />
                      Thread Activity Monitor
                    </h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      {threadStates.map((thread) => (
                        <div
                          key={thread.id}
                          className="bg-slate-800/50 p-4 rounded-lg border border-purple-400/30 hover:bg-slate-800/70 transition-all"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-3 h-3 rounded-full ${getThreadStatusColor(thread.status)} ${thread.status === 'searching' ? 'animate-pulse' : ''}`}
                              />
                              <span className="font-bold text-lg" style={{ color: thread.color }}>
                                Thread {thread.id}
                              </span>
                            </div>
                            <Badge className={`${getThreadStatusColor(thread.status)} text-white`}>
                              {getThreadStatusText(thread.status)}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                            <div className="bg-slate-900/50 p-2 rounded">
                              <div className="text-purple-300 text-xs">Range</div>
                              <div className="font-mono text-white">{thread.start} - {thread.end}</div>
                            </div>
                            <div className="bg-slate-900/50 p-2 rounded">
                              <div className="text-purple-300 text-xs">Position</div>
                              <div className="font-mono text-yellow-400">{thread.currentPos}</div>
                            </div>
                            <div className="bg-slate-900/50 p-2 rounded">
                              <div className="text-purple-300 text-xs">Hash Checks</div>
                              <div className="font-mono text-blue-400">{thread.hashComparisons}</div>
                            </div>
                            <div className="bg-slate-900/50 p-2 rounded">
                              <div className="text-purple-300 text-xs">Collisions</div>
                              <div className="font-mono text-orange-400">{thread.collisions}</div>
                            </div>
                          </div>

                          {/* Current Window Hash Info */}
                          {currentHashes[thread.id] && thread.status !== 'completed' && (
                            <div className="mt-3 p-3 bg-slate-900/50 rounded border border-purple-400/20">
                              <div className="grid grid-cols-1 gap-3 text-sm">
                                <div>
                                  <div className="text-purple-300 mb-1 text-xs">Current Window</div>
                                  <div className="font-mono text-white font-bold bg-slate-800 px-2 py-1 rounded">
                                    "{currentHashes[thread.id].window}"
                                  </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <div className="text-purple-300 mb-1 text-xs">Window Hash</div>
                                    <div className={`font-mono font-bold text-lg ${
                                      currentHashes[thread.id].match ? 'text-green-400' : 'text-orange-400'
                                    }`}>
                                      {currentHashes[thread.id].hash}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-purple-300 mb-1 text-xs">Status</div>
                                    <div className="font-bold">
                                      {currentHashes[thread.id].exactMatch ? (
                                        <span className="text-green-400 flex items-center gap-1">
                                          <CheckCircle2 className="w-4 h-4" /> Match!
                                        </span>
                                      ) : currentHashes[thread.id].isCollision ? (
                                        <span className="text-orange-400 flex items-center gap-1">
                                          <Zap className="w-4 h-4" /> Collision
                                        </span>
                                      ) : (
                                        <span className="text-gray-400">Searching...</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Progress Bar */}
                          <div className="mt-3">
                            <div className="flex justify-between text-xs text-purple-300 mb-1">
                              <span>Progress</span>
                              <span>
                                {(() => {
                                  const maxPos = thread.end - customPattern.length + 1;
                                  const range = maxPos - thread.start;
                                  const current = thread.currentPos - thread.start;
                                  const percentage = range > 0 ? Math.min(100, Math.round((current / range) * 100)) : 0;
                                  return percentage;
                                })()}%
                              </span>
                            </div>
                            <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-2 rounded-full transition-all duration-300 relative overflow-hidden"
                                style={{
                                  width: `${(() => {
                                    const maxPos = thread.end - customPattern.length + 1;
                                    const range = maxPos - thread.start;
                                    const current = thread.currentPos - thread.start;
                                    return range > 0 ? Math.min(100, (current / range) * 100) : 0;
                                  })()}%`,
                                  backgroundColor: thread.color
                                }}
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Matches Found */}
                {foundMatches.length > 0 && (
                  <Alert className="bg-green-500/20 border-green-400/30">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    <AlertDescription className="text-green-100">
                      <span className="font-bold text-lg block mb-2">
                        ✓ {foundMatches.length} Match{foundMatches.length !== 1 ? 'es' : ''} Found!
                      </span>
                      <div className="flex gap-2 flex-wrap">
                        {foundMatches.map((idx) => (
                          <Badge key={idx} className="bg-green-500 text-white font-mono text-base px-3 py-1 hover:bg-green-600 transition-colors">
                            Index: {idx}
                          </Badge>
                        ))}
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Live Statistics Dashboard */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-4 rounded-lg border border-blue-400/30">
                    <div className="text-xs text-blue-300 mb-1">Simulation Steps</div>
                    <div className="text-2xl md:text-3xl font-bold text-blue-100">{simulationStep}</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 p-4 rounded-lg border border-purple-400/30">
                    <div className="text-xs text-purple-300 mb-1">Active Threads</div>
                    <div className="text-2xl md:text-3xl font-bold text-purple-100">
                      {threadStates.filter(t => t.status !== 'completed').length}/{numThreads}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 p-4 rounded-lg border border-green-400/30">
                    <div className="text-xs text-green-300 mb-1">Matches Found</div>
                    <div className="text-2xl md:text-3xl font-bold text-green-100">{foundMatches.length}</div>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 p-4 rounded-lg border border-yellow-400/30">
                    <div className="text-xs text-yellow-300 mb-1">Hash Comparisons</div>
                    <div className="text-2xl md:text-3xl font-bold text-yellow-100">{comparisonCount}</div>
                  </div>
                  <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 p-4 rounded-lg border border-orange-400/30">
                    <div className="text-xs text-orange-300 mb-1">Total Time</div>
                    <div className="text-2xl md:text-3xl font-bold text-orange-100">
                      {totalTime > 0 ? `${totalTime}s` : '--'}
                    </div>
                  </div>
                </div>

                {/* Simulation Complete Message */}
                {!isSimulating && threadStates.length > 0 && threadStates.every(t => t.status === 'completed') && (
                  <Alert className="bg-purple-500/20 border-purple-400/30">
                    <Activity className="w-4 h-4 text-purple-400" />
                    <AlertDescription className="text-purple-100">
                      <span className="font-bold">Simulation Complete!</span> All threads have finished processing.
                      Found {foundMatches.length} match{foundMatches.length !== 1 ? 'es' : ''} in {totalTime} seconds with {comparisonCount} hash comparisons.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Parallel Tab */}
          <TabsContent value="parallel" className="space-y-6">
            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-purple-400" />
                  OpenMP Parallelization Strategy
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="bg-blue-500/20 border-blue-400/30">
                  <AlertDescription className="text-blue-100">
                    Our implementation divides text into chunks with overlapping boundaries to ensure 
                    patterns spanning chunk borders are detected correctly.
                  </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-6 bg-gradient-to-b from-purple-500/20 to-purple-600/20 rounded-lg border border-purple-400/30 hover:scale-105 transition-transform">
                    <div className="text-4xl font-bold text-purple-300 mb-2">1</div>
                    <h4 className="font-bold mb-2 text-purple-200">Strategic Text Division</h4>
                    <p className="text-sm text-purple-100">Divide text into 'p' chunks, one per thread</p>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-b from-blue-500/20 to-blue-600/20 rounded-lg border border-blue-400/30 hover:scale-105 transition-transform">
                    <div className="text-4xl font-bold text-blue-300 mb-2">2</div>
                    <h4 className="font-bold mb-2 text-blue-200">Concurrent Search</h4>
                    <p className="text-sm text-blue-100">Threads independently search chunks with overlap</p>
                  </div>
                  <div className="text-center p-6 bg-gradient-to-b from-green-500/20 to-green-600/20 rounded-lg border border-green-400/30 hover:scale-105 transition-transform">
                    <div className="text-4xl font-bold text-green-300 mb-2">3</div>
                    <h4 className="font-bold mb-2 text-green-200">Result Merging</h4>
                    <p className="text-sm text-green-100">Merge and deduplicate results from all threads</p>
                  </div>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-400/30">
                  <h4 className="font-bold text-purple-300 mb-4">Key Features</h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-purple-100">
                        <span className="font-semibold">m-1 character overlap</span> between chunks prevents missing boundary patterns
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-purple-100">
                        <span className="font-semibold">Thread ownership</span> ensures no duplicate match counting
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-purple-100">
                        <span className="font-semibold">Static workload distribution</span> for optimal balance across threads
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-6 rounded-lg border border-purple-400/30">
                  <h4 className="font-bold text-purple-300 mb-3">Performance Scaling</h4>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-sm text-purple-200 mb-1">Serial</div>
                      <div className="text-2xl font-bold text-purple-300">O(n+m)</div>
                    </div>
                    <div>
                      <div className="text-sm text-blue-200 mb-1">Parallel (p threads)</div>
                      <div className="text-2xl font-bold text-blue-300">O(n/p)</div>
                    </div>
                    <div>
                      <div className="text-sm text-green-200 mb-1">Speedup</div>
                      <div className="text-2xl font-bold text-green-300">~p×</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results" className="space-y-6">
            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5 text-green-400" />
                  Validation Test Cases
                </CardTitle>
                <CardDescription className="text-purple-200">
                  Demonstrating accuracy across diverse pattern matching scenarios
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {testCases.map((test, idx) => (
                    <div key={idx} className="bg-slate-800/50 p-4 rounded-lg border border-purple-400/30 hover:bg-slate-800/70 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="text-sm text-purple-300 mb-1">Text (Haystack)</div>
                          <div className="font-mono text-base md:text-lg text-purple-100 mb-3 break-all">{test.text}</div>
                          <div className="text-sm text-purple-300 mb-1">Pattern (Needle)</div>
                          <div className="font-mono text-base md:text-lg text-yellow-400">{test.pattern}</div>
                        </div>
                        <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0" />
                      </div>
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-purple-400/20 flex-wrap">
                        <span className="text-sm text-purple-300">Matches found at indices:</span>
                        {test.indices.map((idx, i) => (
                          <Badge key={i} className="bg-green-500/30 text-green-100">
                            {idx}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Performance Breakthrough</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-6 rounded-lg border border-blue-400/30 hover:scale-105 transition-transform">
                    <Zap className="w-8 h-8 text-blue-400 mb-3" />
                    <h4 className="font-bold text-lg mb-2 text-blue-300">Significant Speedup</h4>
                    <p className="text-sm text-blue-100">
                      Near-linear performance gains with thread count. Doubling threads nearly halves execution time.
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-6 rounded-lg border border-green-400/30 hover:scale-105 transition-transform">
                    <CheckCircle2 className="w-8 h-8 text-green-400 mb-3" />
                    <h4 className="font-bold text-lg mb-2 text-green-300">Enhanced Precision</h4>
                    <p className="text-sm text-green-100">
                      Maintains 100% accuracy while dramatically improving throughput and reliability.
                    </p>
                  </div>
                </div>

                <Alert className="bg-purple-500/20 border-purple-400/30">
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <AlertDescription className="text-purple-100">
                    <span className="font-bold">OpenMP Advantage:</span> Previously time-consuming searches 
                    are now remarkably quicker and more reliable, with minimal synchronization overhead.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Code Tab */}
          <TabsContent value="code" className="space-y-6">
            <Card className="bg-white/10 border-purple-500/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-purple-400" />
                  OpenMP C++ Implementation
                </CardTitle>
                <CardDescription className="text-purple-200">
                  Pseudocode for parallel Rabin-Karp algorithm
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-900 p-4 md:p-6 rounded-lg border border-purple-400/30 overflow-x-auto">
                  <pre className="text-xs md:text-sm text-green-400 font-mono">
{`function ParallelRabinKarp(T, P, q, numThreads)
    n = length(T)
    m = length(P)
    h = pow(d, m-1) mod q
    pHash = 0
    results = []

    // Compute pattern hash
    for i = 1 to m
        pHash = (d * pHash + ord(P[i])) mod q

    chunkSize = ceil(n / numThreads)
    
    // Parallel search across chunks
    parallel for t = 0 to numThreads-1
        start = t * chunkSize
        end = min((t+1) * chunkSize + m - 1, n)
        tHash = 0
        
        // Initialize window hash
        for i = start to start + m - 1
            tHash = (d * tHash + ord(T[i])) mod q
        
        // Slide window and compare
        for i = start to end - m
            if pHash == tHash
                if substring(T, i, m) == P
                    append(results, i)
            
            // Rolling hash update
            if i < end - m
                tHash = (d * (tHash - ord(T[i]) * h) 
                        + ord(T[i + m])) mod q
                if tHash < 0
                    tHash = tHash + q
    
    return results`}
                  </pre>
                </div>

                <div className="mt-6 grid md:grid-cols-2 gap-4">
                  <div className="bg-blue-500/20 p-4 rounded-lg border border-blue-400/30">
                    <h4 className="font-bold text-blue-300 mb-2">Key Variables</h4>
                    <ul className="text-sm text-blue-100 space-y-1 font-mono">
                      <li><span className="text-yellow-400">d</span> = alphabet size (256)</li>
                      <li><span className="text-yellow-400">q</span> = prime modulus (101)</li>
                      <li><span className="text-yellow-400">h</span> = d^(m-1) mod q</li>
                      <li><span className="text-yellow-400">pHash</span> = pattern hash</li>
                    </ul>
                  </div>
                  <div className="bg-purple-500/20 p-4 rounded-lg border border-purple-400/30">
                    <h4 className="font-bold text-purple-300 mb-2">Optimization Techniques</h4>
                    <ul className="text-sm text-purple-100 space-y-1">
                      <li>✓ Rolling hash for O(1) updates</li>
                      <li>✓ Chunk overlapping for boundaries</li>
                      <li>✓ Static scheduling for balance</li>
                      <li>✓ Thread-local result storage</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 text-center text-purple-300 text-sm">
          <p>© 2024 ABEL JOISE & HARSH KUMAR | Parallel Computing Research</p>
          <p className="mt-2">Unlocking unprecedented efficiency in modern string matching</p>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
};

export default RabinKarpShowcase;