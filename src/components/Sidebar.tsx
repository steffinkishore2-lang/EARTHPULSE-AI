import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Globe, 
  LineChart, 
  Leaf, 
  AlertTriangle, 
  Zap, 
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const navItems = [
  { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
  { id: 'explorer', label: 'Climate Explorer', icon: Globe },
  { id: 'trends', label: 'Trend Analysis', icon: LineChart },
  { id: 'sustainability', label: 'Sustainability Intel', icon: Leaf },
  { id: 'risk', label: 'Risk Intelligence', icon: AlertTriangle },
  { id: 'ai', label: 'AI Insights', icon: Zap },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-slate-900/50 border border-white/10 backdrop-blur-md lg:hidden"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? 260 : 80 }}
        className={cn(
          "fixed inset-y-0 left-0 z-40 bg-slate-950/80 border-r border-white/5 backdrop-blur-xl transition-all duration-300 overflow-hidden hidden lg:flex flex-col",
          !isOpen && "items-center"
        )}
      >
        <div className="p-6 mb-8 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.5)] flex-shrink-0" />
          {isOpen && (
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent whitespace-nowrap">
              EarthPulse AI
            </span>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative",
                activeTab === item.id 
                  ? "bg-cyan-500/10 text-cyan-400" 
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={20} className={cn("flex-shrink-0", activeTab === item.id && "text-cyan-400")} />
              {isOpen && <span className="font-medium text-sm">{item.label}</span>}
              {activeTab === item.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute left-0 w-1 h-6 bg-cyan-500 rounded-r-full"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <div className={cn(
            "rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 border border-white/5 p-4",
            !isOpen && "hidden"
          )}>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Global Status</div>
            <div className="flex items-center gap-2 text-emerald-400 text-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Intelligence Online
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
};
