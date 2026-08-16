import { useState, useEffect } from 'react';
import { X, MapPin, Building2, Truck, Copy, Check, ChevronRight, Loader2 } from 'lucide-react';
import { fetchPincodeDetail } from '../services/api';

export default function PincodeModal({ pincode, onClose, onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!pincode) return;
    setLoading(true);
    setError(null);

    fetchPincodeDetail(pincode)
      .then(setData)
      .catch((err) => {
        setError(err.response?.data?.error || 'Failed to load pincode details');
      })
      .finally(() => setLoading(false));
  }, [pincode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(pincode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!pincode) return null;

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 pb-4" style={{ borderBottom: '1px solid rgba(148,163,184,0.08)' }}>
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.18), rgba(139,92,246,0.18))' }}
            >
              <MapPin size={22} style={{ color: '#93c5fd' }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  className="text-2xl font-extrabold text-white tracking-wider"
                  style={{ fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace" }}
                >
                  {pincode}
                </h2>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-md transition-all duration-150 focus-ring"
                  style={{
                    background: copied ? 'rgba(34,197,94,0.15)' : 'rgba(148,163,184,0.08)',
                    color: copied ? '#86efac' : '#94a3b8',
                    border: `1px solid ${copied ? 'rgba(34,197,94,0.25)' : 'rgba(148,163,184,0.1)'}`,
                  }}
                  aria-label="Copy pincode"
                >
                  {copied ? <Check size={11} /> : <Copy size={11} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>Bangalore Postal Information</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-slate-800/60 focus-ring"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 size={28} className="animate-spin text-blue-500 mb-3" />
            <p className="text-xs" style={{ color: '#64748b' }}>Loading postal records...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Post Offices List */}
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: '#64748b' }}>
                Post Offices / Localities ({data.areas.length})
              </h3>
              <div className="space-y-2.5">
                {data.areas.map((area, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl"
                    style={{
                      background: 'rgba(15, 23, 42, 0.45)',
                      border: '1px solid rgba(148,163,184,0.08)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <Building2 size={14} className="text-blue-400 flex-shrink-0" />
                          <span className="font-bold text-white text-sm">{area.areaName}</span>
                        </div>
                        <div className="ml-5 space-y-0.5 text-xs">
                          {area.taluk && (
                            <p style={{ color: '#94a3b8' }}>
                              <span style={{ color: '#475569' }}>Taluk:</span> {area.taluk}
                            </p>
                          )}
                          <p style={{ color: '#94a3b8' }}>
                            <span style={{ color: '#475569' }}>District:</span> {area.district}
                          </p>
                          <p style={{ color: '#94a3b8' }}>
                            <span style={{ color: '#475569' }}>State:</span> {area.state}
                          </p>
                          {area.division && (
                            <p style={{ color: '#94a3b8' }}>
                              <span style={{ color: '#475569' }}>Division:</span> {area.division}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 items-end flex-shrink-0">
                        {area.officeType && (
                          <span className="badge badge-purple">{area.officeType}</span>
                        )}
                        {area.deliveryStatus && (
                          <span className={`badge ${area.deliveryStatus === 'Delivery' ? 'badge-green' : 'badge-amber'}`}>
                            <Truck size={10} />
                            {area.deliveryStatus}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Nearby Pincodes */}
            {data.nearby && data.nearby.length > 0 && (
              <div className="pt-4" style={{ borderTop: '1px solid rgba(148,163,184,0.08)' }}>
                <h3 className="text-[11px] font-bold uppercase tracking-wider mb-2.5" style={{ color: '#64748b' }}>
                  Nearby Pincodes (Same Postal Sub-District)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {data.nearby.map((code) => (
                    <button
                      key={code}
                      onClick={() => onNavigate(code)}
                      className="chip text-xs font-mono font-bold focus-ring"
                    >
                      <span>{code}</span>
                      <ChevronRight size={11} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
