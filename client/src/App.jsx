import { useState, useCallback } from 'react';
import { SearchX, AlertCircle, Sparkles } from 'lucide-react';
import Navbar from './components/Navbar';
import SearchBar from './components/SearchBar';
import StatsBanner from './components/StatsBanner';
import PincodeCard from './components/PincodeCard';
import PincodeModal from './components/PincodeModal';
import BrowseTable from './components/BrowseTable';
import Footer from './components/Footer';
import { fetchPincodes, searchAreas } from './services/api';

const SUGGESTED_AREAS = ['Koramangala', 'Indiranagar', 'HSR Layout', 'Whitefield'];

export default function App() {
  const [activeTab, setActiveTab] = useState('search');
  const [results, setResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState('');
  const [selectedPincode, setSelectedPincode] = useState(null);

  const handleSearch = useCallback(async (mode, query) => {
    setSearchLoading(true);
    setSearchError(null);
    setHasSearched(true);
    setLastQuery(query);

    try {
      let data;
      if (mode === 'pincode') {
        if (!/^\d{6}$/.test(query)) {
          setSearchError('Please enter a valid 6-digit Bangalore pincode (e.g. 560034).');
          setResults([]);
          return;
        }
        data = await fetchPincodes({ search: query, limit: 50 });
      } else {
        data = await searchAreas(query, { limit: 50 });
      }
      setResults(data.data || []);
    } catch (err) {
      if (err.response?.status === 400) {
        setSearchError(err.response.data.error);
      } else {
        setSearchError('Unable to connect to the server. Please ensure the backend is running.');
      }
      setResults([]);
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  const handleViewDetail = useCallback((pincode) => {
    setSelectedPincode(pincode);
  }, []);

  const handleModalNavigate = useCallback((pincode) => {
    setSelectedPincode(pincode);
  }, []);

  const handleSuggestionClick = useCallback((area) => {
    handleSearch('area', area);
  }, [handleSearch]);

  return (
    <div
      className="min-h-screen w-full bg-slate-950 text-white flex flex-col items-center"
      style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      {/* ── Navbar - full width bg, centered inner content ── */}
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* ── Main content - centered flex column ── */}
      <main
        className="w-full flex-1 flex flex-col items-center"
        style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}
      >
        <div
          className="w-full max-w-6xl px-4 md:px-6 py-8 md:py-12 flex flex-col items-center text-center"
          style={{ width: '100%', maxWidth: '1152px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
        >
          {activeTab === 'search' && (
            <div
              className="w-full flex flex-col items-center space-y-12"
              style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              {/* Hero & Search bar */}
              <SearchBar onSearch={handleSearch} isLoading={searchLoading} />

              {/* Stats Banner */}
              <StatsBanner />

              {/* Results Container */}
              <div
                className="w-full max-w-5xl"
                style={{ width: '100%', maxWidth: '1024px', margin: '0 auto' }}
              >
                {/* Error Message */}
                {searchError && (
                  <div className="w-full max-w-xl mx-auto p-4 rounded-xl bg-red-950/40 border border-red-800/60 flex items-center gap-3">
                    <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
                    <p className="text-sm text-red-300 text-center flex-1">{searchError}</p>
                  </div>
                )}

                {/* Loading Skeleton Grid */}
                {searchLoading && (
                  <div className="w-full space-y-4">
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                      Searching Bangalore postal directory...
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-3">
                          <div className="flex justify-between items-center">
                            <div className="skeleton h-6 w-24 rounded" />
                            <div className="skeleton h-6 w-14 rounded" />
                          </div>
                          <div className="skeleton h-4 w-3/4 rounded" />
                          <div className="skeleton h-3 w-1/2 rounded" />
                          <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                            <div className="skeleton h-5 w-20 rounded-full" />
                            <div className="skeleton h-5 w-16 rounded" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!searchError && hasSearched && !searchLoading && results.length === 0 && (
                  <div className="w-full max-w-md mx-auto py-10 px-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col items-center">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400">
                      <SearchX size={26} />
                    </div>
                    <h3 className="text-base font-bold text-white mb-1">
                      No results found for &ldquo;<span className="text-indigo-400">{lastQuery}</span>&rdquo;
                    </h3>
                    <p className="text-xs text-slate-400 mb-5">
                      Double check the spelling or try searching for one of the popular Bangalore localities:
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {SUGGESTED_AREAS.map((area) => (
                        <button
                          key={area}
                          onClick={() => handleSuggestionClick(area)}
                          className="px-3 py-1 rounded-full border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <Sparkles size={11} className="text-indigo-400" />
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Results Grid */}
                {!searchLoading && results.length > 0 && (
                  <div className="w-full space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Showing <span className="text-indigo-400 font-bold">{results.length}</span> matching result{results.length !== 1 ? 's' : ''}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {results.map((record, i) => (
                        <PincodeCard
                          key={record.id}
                          record={record}
                          index={i}
                          onViewDetail={handleViewDetail}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'browse' && (
            <div className="w-full text-left">
              <BrowseTable onViewDetail={handleViewDetail} />
            </div>
          )}
        </div>
      </main>

      {/* ── Footer ── */}
      <Footer />

      {/* ── Detail Modal ── */}
      {selectedPincode && (
        <PincodeModal
          pincode={selectedPincode}
          onClose={() => setSelectedPincode(null)}
          onNavigate={handleModalNavigate}
        />
      )}
    </div>
  );
}
