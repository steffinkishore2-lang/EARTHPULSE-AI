import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, AlertCircle, CheckCircle2, Zap } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export interface Alert {
  id: string;
  type: 'risk' | 'success' | 'info';
  message: string;
  timestamp: string;
  country: string;
}

const ALERT_MESSAGES = [
  { type: 'risk', msg: 'Surface temperature anomaly detected', category: 'Thermal' },
  { type: 'success', msg: 'Renewable grid capacity exceeded 80%', category: 'Energy' },
  { type: 'info', msg: 'Satellite data sync complete', category: 'Sync' },
  { type: 'risk', msg: 'Elevated precipitation risk model active', category: 'Hydro' },
  { type: 'success', msg: 'Carbon sequestration target achieved', category: 'Carbon' },
];

const COUNTRIES = ['USA', 'CHN', 'BRA', 'DEU', 'IND', 'NOR', 'AUS', 'KEN'];

export const LiveFeed: React.FC = () => {
  const [alerts, setAlerts] = React.useState<Alert[]>([]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      const randomMsg = ALERT_MESSAGES[Math.floor(Math.random() * ALERT_MESSAGES.length)];
      const randomCountry = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
      
      const newAlert: Alert = {
        id: Math.random().toString(36).substr(2, 9),
        type: randomMsg.type as any,
        message: randomMsg.msg,
        country: randomCountry,
        timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      setAlerts(prev => [newAlert, ...prev].slice(0, 5));
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <Activity size={14} className="text-cyan-400 animate-pulse" />
          Live Telemetry Stream
        </h3>
        <span className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/20">
          REALTIME
        </span>
      </div>
      
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              className={cn(
                "p-3 rounded-xl border flex gap-3 items-start backdrop-blur-md transition-colors",
                alert.type === 'risk' ? "bg-rose-500/5 border-rose-500/20" : 
                alert.type === 'success' ? "bg-emerald-500/5 border-emerald-500/20" : 
                "bg-cyan-500/5 border-cyan-500/20"
              )}
            >
              <div className={cn(
                "mt-0.5",
                alert.type === 'risk' ? "text-rose-400" : 
                alert.type === 'success' ? "text-emerald-400" : 
                "text-cyan-400"
              )}>
                {alert.type === 'risk' && <AlertCircle size={14} />}
                {alert.type === 'success' && <CheckCircle2 size={14} />}
                {alert.type === 'info' && <Zap size={14} />}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-[10px] font-bold text-white/40 uppercase">{alert.country}</span>
                  <span className="text-[10px] font-mono text-white/20">{alert.timestamp}</span>
                </div>
                <p className="text-xs text-white/80 leading-snug">{alert.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
