import { useState, useEffect } from 'react';
import { Hash, MapPin, Landmark, Truck } from 'lucide-react';
import { fetchStats } from '../services/api';

const STAT_ICONS = [
  { key: 'uniquePincodes', label: 'Total Pincodes', icon: Hash, color: '#818cf8' },
  { key: 'totalRecords', label: 'Localities Covered', icon: MapPin, color: '#a78bfa' },
  { key: 'uniqueTaluks', label: 'Taluks', icon: Landmark, color: '#34d399' },
  { key: 'deliveryPct', label: 'Delivery Coverage', icon: Truck, color: '#fbbf24', suffix: '%' },
];

export default function StatsBanner() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats()
      .then((data) => {
        const deliveryPct =
          data.totalRecords > 0
            ? Math.round((data.deliveryOffices / data.totalRecords) * 100)
            : 0;
        setStats({ ...data, deliveryPct });
      })
      .catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div
        className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4"
        style={{ width: '100%', maxWidth: '896px', margin: '0 auto' }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 text-center">
            <div className="skeleton h-8 w-16 mx-auto mb-2 rounded-lg" />
            <div className="skeleton h-3 w-24 mx-auto rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4"
      style={{ width: '100%', maxWidth: '896px', margin: '0 auto' }}
    >
      {STAT_ICONS.map(({ key, label, icon: Icon, color, suffix }) => (
        <div
          key={key}
          className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5 text-center transition-all hover:bg-slate-900 hover:border-slate-700"
        >
          <div className="flex items-center justify-center mb-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `${color}18` }}
            >
              <Icon size={16} style={{ color }} />
            </div>
          </div>
          <p className="text-2xl font-extrabold tracking-tight" style={{ color }}>
            {stats[key]?.toLocaleString()}
            {suffix || ''}
          </p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}
