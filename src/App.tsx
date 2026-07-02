/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Thermometer, 
  Wind, 
  Droplets, 
  Trees, 
  Waves, 
  Users,
  Zap,
  Filter,
  Search,
  ChevronRight,
  Activity
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar
} from 'recharts';

import { Sidebar } from './components/Sidebar';
import { KPICard } from './components/KPICard';
import { ClimateMap } from './components/ClimateMap';
import { LiveFeed } from './components/LiveFeed';
import { generateData, ClimateRecord, calculateSustainabilityScore, calculateRiskScore, COUNTRIES } from './types';
import { formatNumber, cn } from './lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = React.useState('overview');
  const [data] = React.useState<ClimateRecord[]>(generateData());
  const [selectedYear, setSelectedYear] = React.useState(2024);
  const [selectedCountry, setSelectedCountry] = React.useState<string | null>(null);
  const [regionAnalysis, setRegionAnalysis] = React.useState<any>(null);
  const [isLoadingRegion, setIsLoadingRegion] = React.useState(false);
  const [aiInsights, setAiInsights] = React.useState<any[]>([]);
  const [isLoadingInsights, setIsLoadingInsights] = React.useState(false);

  const fetchRegionAnalysis = async (iso: string) => {
    const country = COUNTRIES.find(c => c.code === iso)?.name || iso;
    const history = data.filter(d => d.isoCode === iso);
    
    setIsLoadingRegion(true);
    setRegionAnalysis(null);
    try {
      const res = await fetch('/api/region-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, history })
      });
      const result = await res.json();
      setRegionAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingRegion(false);
    }
  };

  const handleCountrySelect = (iso: string) => {
    setSelectedCountry(iso);
    fetchRegionAnalysis(iso);
  };

  const filteredData = React.useMemo(() => {
    return data.filter(d => d.year === selectedYear);
  }, [data, selectedYear]);

  const globalStats = React.useMemo(() => {
    const yearData = data.filter(d => d.year === selectedYear);
    return {
      avgTemp: yearData.reduce((acc, d) => acc + d.avgTemp, 0) / yearData.length,
      avgCO2: yearData.reduce((acc, d) => acc + d.co2Emissions, 0) / yearData.length,
      renewable: yearData.reduce((acc, d) => acc + d.renewableEnergy, 0) / yearData.length,
      population: yearData.reduce((acc, d) => acc + d.population, 0),
      forest: yearData.reduce((acc, d) => acc + d.forestArea, 0) / yearData.length,
      seaLevel: yearData[0]?.seaLevelRise || 0
    };
  }, [data, selectedYear]);

  const fetchAIInsights = async () => {
    setIsLoadingInsights(true);
    try {
      const sample = filteredData.slice(0, 10);
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ climateData: sample })
      });
      const result = await res.json();
      setAiInsights(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingInsights(false);
    }
  };

  React.useEffect(() => {
    if (activeTab === 'ai' && aiInsights.length === 0) {
      fetchAIInsights();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-cyan-500/30">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="lg:ml-[260px] p-6 lg:p-10 max-w-[1600px] mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white mb-2">
              {activeTab === 'overview' && "Global Intelligence Dashboard"}
              {activeTab === 'explorer' && "Climate Explorer & Geospatial View"}
              {activeTab === 'trends' && "Temporal Trend Analysis"}
              {activeTab === 'sustainability' && "Sustainability Index"}
              {activeTab === 'risk' && "Climate Risk Assessments"}
              {activeTab === 'ai' && "AI-Driven Strategic Insights"}
            </h1>
            <p className="text-slate-400 font-medium">Real-time planetary monitoring and predictive analytics.</p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/50 p-1.5 rounded-2xl border border-white/5 backdrop-blur-md">
            <div className="px-4 py-2 text-sm font-semibold text-slate-400 uppercase tracking-widest">Year Filter</div>
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-slate-800 text-white rounded-xl px-4 py-2 border border-white/10 outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all appearance-none cursor-pointer"
            >
              {Array.from({ length: 37 }, (_, i) => 1990 + i).reverse().map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </header>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <KPICard 
                    title="Global Avg Temperature" 
                    value={globalStats.avgTemp.toFixed(1)} 
                    unit="°C" 
                    trend={1.2}
                    icon={Thermometer}
                    description="Global surface temperature anomaly"
                  />
                  <KPICard 
                    title="CO₂ Concentration" 
                    value={globalStats.avgCO2.toFixed(1)} 
                    unit="ppm" 
                    trend={4.5}
                    icon={Wind}
                    description="Average atmospheric carbon levels"
                  />
                  <KPICard 
                    title="Renewable Transition" 
                    value={globalStats.renewable.toFixed(1)} 
                    unit="%" 
                    trend={-8.4}
                    icon={Zap}
                    description="Global energy from green sources"
                  />
                  
                  {/* Dynamics chart */}
                  <div className="md:col-span-2 lg:col-span-3 bg-slate-900/40 border border-white/5 rounded-3xl p-8 backdrop-blur-md">
                     <div className="flex justify-between items-center mb-8">
                       <h2 className="text-xl font-bold">Climate Dynamics Overview</h2>
                       <div className="flex gap-2">
                         <div className="w-3 h-3 rounded-full bg-cyan-500" />
                         <div className="w-3 h-3 rounded-full bg-emerald-500" />
                       </div>
                     </div>
                     <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={data.filter(d => d.country === (selectedCountry || "United States"))}>
                            <defs>
                              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="year" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                              itemStyle={{ color: '#fff' }}
                            />
                            <Area type="monotone" dataKey="avgTemp" stroke="#22d3ee" fillOpacity={1} fill="url(#colorTemp)" strokeWidth={3} />
                          </AreaChart>
                        </ResponsiveContainer>
                     </div>
                  </div>
                </div>

                <div className="lg:col-span-1 space-y-6">
                   <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
                      <LiveFeed />
                   </div>
                   <div className="bg-gradient-to-br from-cyan-600/20 to-blue-600/20 border border-cyan-500/20 rounded-3xl p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center mx-auto mb-4">
                         <Waves className="text-cyan-400" size={24} />
                      </div>
                      <h3 className="text-xl font-bold mb-1">Sea Level</h3>
                      <div className="text-4xl font-black text-cyan-400 mb-2">+{globalStats.seaLevel}mm</div>
                      <p className="text-xs text-slate-500">Cumulative global mean rise</p>
                   </div>
                </div>
              </div>
            )}

            {activeTab === 'explorer' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 <div className="lg:col-span-2 h-[700px]">
                    <ClimateMap 
                      data={filteredData} 
                      onCountrySelect={handleCountrySelect}
                      metric="avgTemp"
                    />
                 </div>
                 <div className="space-y-6">
                    {selectedCountry ? (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-slate-900/40 border border-cyan-500/30 rounded-3xl p-6 backdrop-blur-xl relative overflow-hidden"
                      >
                        <div className="flex justify-between items-start mb-6">
                           <div>
                              <h3 className="text-2xl font-bold text-white">
                                {COUNTRIES.find(c => c.code === selectedCountry)?.name || selectedCountry}
                              </h3>
                              <p className="text-xs text-cyan-400 font-mono tracking-tighter uppercase">TERRITORY TELEMETRY</p>
                           </div>
                           <button 
                             onClick={() => setSelectedCountry(null)}
                             className="text-slate-500 hover:text-white"
                           >
                             <Search size={18} />
                           </button>
                        </div>

                        {isLoadingRegion ? (
                          <div className="space-y-4 py-10">
                             <div className="h-4 bg-white/5 rounded w-3/4 animate-pulse" />
                             <div className="h-4 bg-white/5 rounded w-1/2 animate-pulse" />
                             <div className="h-20 bg-white/5 rounded w-full animate-pulse" />
                          </div>
                        ) : regionAnalysis ? (
                          <div className="space-y-6">
                             <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                   <div className="text-[10px] text-slate-500 uppercase mb-1">Risk Profile</div>
                                   <div className={cn(
                                     "text-lg font-bold",
                                     regionAnalysis.riskProfile === 'High' ? "text-rose-400" : "text-emerald-400"
                                   )}>{regionAnalysis.riskProfile}</div>
                                </div>
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                   <div className="text-[10px] text-slate-500 uppercase mb-1">Primary Stressor</div>
                                   <div className="text-lg font-bold text-white line-clamp-1">{regionAnalysis.primaryStressor}</div>
                                </div>
                             </div>

                             <div>
                                <div className="text-[10px] text-slate-500 uppercase mb-2">Policy Recommendation</div>
                                <p className="text-sm text-slate-300 leading-relaxed italic border-l-2 border-cyan-500 pl-4 py-1">
                                  {regionAnalysis.recommendation}
                                </p>
                             </div>

                             <div className="p-4 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl">
                                <div className="text-[10px] text-cyan-500 font-bold uppercase mb-2">2030 Trajectory</div>
                                <p className="text-sm text-cyan-100/70">{regionAnalysis.outlook}</p>
                             </div>
                          </div>
                        ) : (
                          <div className="text-center py-20 text-slate-500 italic">Failed to load analysis</div>
                        )}
                      </motion.div>
                    ) : (
                      <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                          <Filter size={18} className="text-cyan-400" />
                          Region Intelligence
                        </h3>
                        <div className="space-y-3">
                           {filteredData.sort((a, b) => b.avgTemp - a.avgTemp).slice(0, 8).map((c, i) => (
                             <button 
                               key={c.isoCode} 
                               onClick={() => handleCountrySelect(c.isoCode)}
                               className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/30 transition-all group"
                             >
                                <div className="flex items-center gap-3">
                                   <span className="text-xs font-bold text-slate-500">0{i+1}</span>
                                   <span className="font-medium group-hover:text-cyan-400">{c.country}</span>
                                </div>
                                <span className="text-rose-400 font-bold">{c.avgTemp}°</span>
                             </button>
                           ))}
                        </div>
                      </div>
                    )}

                    <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-3xl p-6">
                       <h3 className="font-bold mb-2">Observer Mode</h3>
                       <p className="text-sm text-slate-400 mb-4">Select any nation on the map to trigger deep territory analysis for that territory.</p>
                       <button 
                        onClick={() => handleCountrySelect('USA')}
                        className="w-full py-3 bg-cyan-500 text-slate-950 font-bold rounded-xl hover:bg-cyan-400 transition-colors flex items-center justify-center gap-2"
                       >
                         Explore Regions <ChevronRight size={18} />
                       </button>
                    </div>
                 </div>
              </div>
            )}

            {activeTab === 'trends' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8">
                      <h3 className="font-bold text-xl mb-6">Carbon Trajectory</h3>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={data.filter(d => d.country === "United States")}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="year" stroke="#475569" fontSize={12} />
                            <YAxis stroke="#475569" fontSize={12} />
                            <Tooltip 
                               contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            />
                            <Line type="monotone" dataKey="co2Emissions" stroke="#10b981" strokeWidth={4} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                   </div>
                   <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8">
                      <h3 className="font-bold text-xl mb-6">Extreme Weather Velocity</h3>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={data.filter(d => d.country === "United States")}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="year" stroke="#475569" fontSize={12} />
                            <YAxis stroke="#475569" fontSize={12} />
                            <Tooltip 
                               contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            />
                            <Bar dataKey="extremeWeatherEvents" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                   </div>
                </div>
                <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8">
                   <h3 className="font-bold text-xl mb-6">Sustainable Transition Matrix</h3>
                   <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data.filter(d => d.country === "United States")}>
                          <XAxis dataKey="year" stroke="#475569" fontSize={12} />
                          <YAxis stroke="#475569" fontSize={12} />
                          <Tooltip />
                          <Area type="monotone" dataKey="renewableEnergy" stackId="1" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.2} />
                          <Area type="monotone" dataKey="forestArea" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                        </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>
              </div>
            )}

            {activeTab === 'sustainability' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <h3 className="text-2xl font-bold">Top Sustainable Nations</h3>
                   <div className="space-y-4">
                      {filteredData
                        .map(d => ({ ...d, score: calculateSustainabilityScore(d) }))
                        .sort((a, b) => b.score - a.score)
                        .slice(0, 6)
                        .map((c, i) => (
                          <div key={c.isoCode} className="p-6 bg-slate-900/40 border border-white/5 rounded-2xl flex items-center justify-between group hover:border-emerald-500/30 transition-all">
                             <div className="flex items-center gap-6">
                                <div className="text-2xl font-black text-slate-800 group-hover:text-emerald-500/20 transition-colors">#{i+1}</div>
                                <div>
                                   <div className="font-bold text-lg">{c.country}</div>
                                   <div className="text-xs text-slate-500 uppercase tracking-widest">Sustainability Index</div>
                                </div>
                             </div>
                             <div className="text-right">
                                <div className="text-3xl font-black text-emerald-400">{c.score}</div>
                                <div className="text-[10px] text-slate-500">PT SCALE</div>
                             </div>
                          </div>
                        ))}
                   </div>
                </div>
                <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 flex flex-col justify-center items-center">
                   <div className="relative w-64 h-64 mb-10">
                      <svg className="w-full h-full transform -rotate-90">
                         <circle cx="128" cy="128" r="110" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-800" />
                         <circle cx="128" cy="128" r="110" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={690} strokeDashoffset={690 - (690 * globalStats.renewable / 100)} className="text-emerald-500" strokeLinecap="round" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                         <span className="text-5xl font-black text-white">{globalStats.renewable.toFixed(0)}%</span>
                         <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Renewable Share</span>
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-6 w-full">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                         <div className="text-slate-500 text-xs mb-1">Forest Integrity</div>
                         <div className="text-xl font-bold text-emerald-400">{globalStats.forest.toFixed(1)}%</div>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                         <div className="text-slate-500 text-xs mb-1">CO2 Footprint</div>
                         <div className="text-xl font-bold text-rose-400">{globalStats.avgCO2.toFixed(1)}t</div>
                      </div>
                   </div>
                </div>
              </div>
            )}

            {activeTab === 'risk' && (
               <div className="space-y-8">
                  <div className="p-8 bg-gradient-to-r from-rose-600/10 to-transparent border-l-4 border-rose-600 rounded-3xl bg-slate-900/40">
                     <h3 className="text-2xl font-bold mb-2">Critical Exposure Warning</h3>
                     <p className="text-slate-400 max-w-2xl">
                        AI identifies increased vulnerability in coastal territories due to accelerated thermal expansion of oceans and frequency of extreme meteorological events.
                     </p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                     {filteredData
                       .map(d => ({ ...d, risk: calculateRiskScore(d) }))
                       .sort((a, b) => b.risk - a.risk)
                       .slice(0, 9)
                       .map(c => (
                         <div key={c.isoCode} className="p-6 bg-slate-900/40 border border-white/5 rounded-2xl relative overflow-hidden group">
                            <div className={cn(
                              "absolute top-0 right-0 w-1 h-full",
                              c.risk > 70 ? "bg-rose-500" : c.risk > 40 ? "bg-amber-500" : "bg-emerald-500"
                            )} />
                            <h4 className="font-bold text-lg mb-4">{c.country}</h4>
                            <div className="flex justify-between items-end">
                               <div>
                                  <div className="text-xs text-slate-500 uppercase mb-1">Risk Score</div>
                                  <div className={cn(
                                    "text-3xl font-black",
                                    c.risk > 70 ? "text-rose-500" : c.risk > 40 ? "text-amber-500" : "text-emerald-500"
                                  )}>{c.risk}</div>
                               </div>
                               <div className="text-right text-xs text-slate-500">
                                  <div>TEMP: +{(c.avgTemp - 15).toFixed(1)}°C</div>
                                  <div>WAVES: {c.seaLevelRise}mm</div>
                               </div>
                            </div>
                         </div>
                       ))}
                  </div>
               </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-8">
                 <div className="flex items-center justify-between mb-6">
                    <div>
                       <h3 className="text-2xl font-bold flex items-center gap-2">
                          <Zap className="text-cyan-400" />
                          Strategic Intelligence Core
                       </h3>
                       <p className="text-slate-400">Analysis provided by EarthPulse AI Engine</p>
                    </div>
                    <button 
                      onClick={fetchAIInsights}
                      disabled={isLoadingInsights}
                      className="px-6 py-3 bg-white text-slate-950 font-bold rounded-xl hover:bg-slate-200 transition-all disabled:opacity-50"
                    >
                      {isLoadingInsights ? "Analyzing..." : "Refresh Intelligence"}
                    </button>
                 </div>

                 {isLoadingInsights ? (
                   <div className="space-y-6">
                      <div className="p-8 bg-slate-900/60 border border-cyan-500/20 rounded-3xl font-mono text-sm text-cyan-400/80 space-y-2 overflow-hidden relative">
                         <div className="flex items-center gap-2 mb-4 text-cyan-400">
                            <Activity size={16} className="animate-pulse" />
                            <span>INITIALIZING NEURAL ANALYSIS...</span>
                         </div>
                         <motion.div 
                           initial={{ opacity: 0 }}
                           animate={{ opacity: [0, 1, 0] }}
                           transition={{ repeat: Infinity, duration: 1.5 }}
                         >
                            &gt; CONNECTING TO GLOBAL CLIMATE REPOSITORY... DONE
                         </motion.div>
                         <div>&gt; AGGREGATING MULTI-DIMENSIONAL DATASETS...</div>
                         <div>&gt; CALCULATING THERMAL TRAJECTORIES...</div>
                         <div className="text-emerald-400">&gt; CROSS-REFERENCING SUSTAINABILITY METRICS... SUCCESS</div>
                         <div className="animate-pulse">&gt; GENERATING STRATEGIC INSIGHTS...</div>
                         
                         {/* Scanline effect */}
                         <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent h-20 w-full animate-[scan_3s_linear_infinite]" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 opacity-40 grayscale">
                        {[1,2].map(i => (
                          <div key={i} className="h-[200px] bg-slate-900/40 rounded-3xl border border-white/5" />
                        ))}
                      </div>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {aiInsights.map((insight, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.1 }}
                          className="p-8 bg-slate-900/40 border border-white/5 rounded-3xl backdrop-blur-md relative overflow-hidden group"
                        >
                           <div className="absolute top-0 right-0 p-4">
                              <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20">
                                 {insight.category}
                              </span>
                           </div>
                           <h4 className="text-xl font-bold mb-4 pr-12 group-hover:text-cyan-400 transition-colors">{insight.title}</h4>
                           <p className="text-slate-400 leading-relaxed italic">
                             "{insight.content}"
                           </p>
                        </motion.div>
                      ))}
                      {aiInsights.length === 0 && !isLoadingInsights && (
                        <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-3xl">
                           <div className="text-slate-500 mb-4 italic">No insights generated for current selection</div>
                           <button onClick={fetchAIInsights} className="text-cyan-400 hover:underline">Trigger Initialization</button>
                        </div>
                      )}
                   </div>
                 )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Background decoration */}
      <div className="fixed top-0 right-0 -z-10 w-[600px] h-[600px] bg-cyan-500/10 blur-[150px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="fixed bottom-0 left-0 -z-10 w-[600px] h-[600px] bg-emerald-500/10 blur-[150px] rounded-full -translate-x-1/2 translate-y-1/2 pointer-events-none" />
    </div>
  );
}
