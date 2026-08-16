import { Copy, Eye, Building2, MapPin, Check } from 'lucide-react';
import { useState } from 'react';

export default function PincodeCard({ record, index, onViewDetail }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(record.pincode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const delayClass = `stagger-${Math.min(index + 1, 6)}`;

  return (
    <div
      className={`glass-card p-5 cursor-pointer opacity-0 animate-fade-in-up ${delayClass}`}
      onClick={() => onViewDetail(record.pincode)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onViewDetail(record.pincode)}
    >
      {/* Top row: large pincode + copy */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xl font-extrabold tracking-wider"
          style={{
            fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
            color: '#e2e8f0',
          }}
        >
          {record.pincode}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition-all duration-150"
          style={{
            background: copied ? 'rgba(34,197,94,0.12)' : 'rgba(148,163,184,0.06)',
            color: copied ? '#86efac' : '#64748b',
            border: `1px solid ${copied ? 'rgba(34,197,94,0.25)' : 'rgba(148,163,184,0.08)'}`,
          }}
          aria-label={copied ? 'Copied' : `Copy pincode ${record.pincode}`}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      {/* Area name */}
      <div className="flex items-start gap-2 mb-3">
        <Building2
          size={14}
          className="mt-0.5 flex-shrink-0"
          style={{ color: '#475569' }}
        />
        <div>
          <p className="text-sm font-semibold text-slate-200 leading-snug">
            {record.areaName}
          </p>
          {record.taluk && (
            <p className="text-xs mt-0.5" style={{ color: '#475569' }}>
              {record.taluk}
            </p>
          )}
        </div>
      </div>

      {/* Bottom: badges + view detail */}
      <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid rgba(148,163,184,0.05)' }}>
        <div className="flex gap-1.5 flex-wrap">
          {record.district && (
            <span className="badge badge-blue">{record.district}</span>
          )}
          {record.deliveryStatus && (
            <span
              className={`badge ${
                record.deliveryStatus === 'Delivery'
                  ? 'badge-green'
                  : 'badge-amber'
              }`}
            >
              {record.deliveryStatus}
            </span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewDetail(record.pincode);
          }}
          className="flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition-all duration-150"
          style={{
            background: 'rgba(59,130,246,0.08)',
            color: '#60a5fa',
            border: '1px solid rgba(59,130,246,0.15)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(59,130,246,0.18)';
            e.currentTarget.style.borderColor = 'rgba(59,130,246,0.35)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(59,130,246,0.08)';
            e.currentTarget.style.borderColor = 'rgba(59,130,246,0.15)';
          }}
        >
          <Eye size={12} />
          Details
        </button>
      </div>
    </div>
  );
}
