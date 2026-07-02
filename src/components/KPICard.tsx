import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: number;
  icon: React.ElementType;
  description: string;
}

export const KPICard: React.FC<KPICardProps> = ({ title, value, unit, trend, icon: Icon, description }) => {
  const isPositive = trend && trend > 0;
  
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-slate-900/40 border border-white/5 rounded-2xl p-6 backdrop-blur-sm group transition-all"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          <Icon size={20} />
        </div>
        {trend !== undefined && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full border",
            isPositive ? "text-rose-400 bg-rose-400/10 border-rose-400/20" : "text-emerald-400 bg-emerald-400/10 border-emerald-400/20"
          )}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-white">{value}</span>
          {unit && <span className="text-slate-500 text-sm font-medium">{unit}</span>}
        </div>
        <p className="text-xs text-slate-500 line-clamp-1">{description}</p>
      </div>
    </motion.div>
  );
};
