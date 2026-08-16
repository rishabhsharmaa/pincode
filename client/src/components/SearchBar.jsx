import { useState, useCallback } from 'react';
import { Search, Hash, MapPinned, X, Loader2, MapPin } from 'lucide-react';

const POPULAR_AREAS = [
  'Koramangala', 'Indiranagar', 'HSR Layout', 'Whitefield',
  'Jayanagar', 'Electronic City', 'Marathahalli', 'Hebbal',
];

export default function SearchBar({ onSearch, isLoading }) {
  const [mode, setMode] = useState('area');
  const [query, setQuery] = useState('');

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(mode, query.trim());
  }, [mode, query, onSearch]);

  const handleChipClick = useCallback((area) => {
    setMode('area');
    setQuery(area);
    onSearch('area', area);
  }, [onSearch]);

  const clearQuery = () => {
    setQuery('');
  };

  return (
    <div
      className="w-full max-w-2xl flex flex-col items-center text-center"
      style={{ width: '100%', maxWidth: '672px', margin: '0 auto' }}
    >
      {/* Hero Heading */}
      <h1 className="text-4xl md:text-5xl font-extrabold text-white mt-4 sm:mt-6 mb-2 tracking-tight text-center">
        Find Any Bangalore
      </h1>
      <h2 className="text-4xl md:text-5xl font-extrabold text-indigo-400 mb-4 tracking-tight text-center">
        Pincode Instantly
      </h2>
      <p className="text-slate-400 max-w-md mx-auto mb-8 text-sm sm:text-base text-center">
        Search by locality name or pincode across 400+ Bangalore post offices
      </p>

      {/* Mode toggle */}
      <div className="flex justify-center gap-2 mb-4 w-full">
        <div className="inline-flex p-1 rounded-xl gap-1 bg-slate-900 border border-slate-800">
          <button
            onClick={() => setMode('area')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
              mode === 'area'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapPinned size={15} />
            By Locality
          </button>
          <button
            onClick={() => setMode('pincode')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
              mode === 'pincode'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Hash size={15} />
            By Pincode
          </button>
        </div>
      </div>

      {/* Search input row */}
      <form onSubmit={handleSubmit} className="w-full relative mb-5">
        <div className="relative w-full flex items-center">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'pincode'
                ? 'Enter 6-digit pincode (e.g. 560034)'
                : 'Type a locality name (e.g. Koramangala, HSR)'
            }
            className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl pl-11 pr-24 py-3 text-white text-sm sm:text-base outline-none transition-colors"
            maxLength={mode === 'pincode' ? 6 : 100}
            inputMode={mode === 'pincode' ? 'numeric' : 'text'}
          />
          {query && (
            <button
              type="button"
              onClick={clearQuery}
              className="absolute right-20 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            {isLoading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              'Search'
            )}
          </button>
        </div>
      </form>

      {/* Popular searches */}
      <div className="flex flex-wrap justify-center gap-2 items-center w-full">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">
          Popular:
        </span>
        {POPULAR_AREAS.map((area) => (
          <button
            key={area}
            onClick={() => handleChipClick(area)}
            className="px-3 py-1 rounded-full border border-slate-700 bg-slate-900/60 hover:bg-slate-800 text-xs text-slate-300 transition-colors cursor-pointer flex items-center gap-1"
          >
            <MapPin size={11} className="text-indigo-400" />
            {area}
          </button>
        ))}
      </div>
    </div>
  );
}
