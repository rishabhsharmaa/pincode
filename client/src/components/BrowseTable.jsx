import { useState, useEffect, useCallback } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Eye } from 'lucide-react';
import { fetchPincodes } from '../services/api';

const ITEMS_PER_PAGE_OPTIONS = [10, 20, 50];

export default function BrowseTable({ onViewDetail }) {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('pincode');
  const [order, setOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async (page, limit, searchTerm, sort, sortOrder) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPincodes({
        page,
        limit,
        search: searchTerm,
        sortBy: sort,
        order: sortOrder,
      });
      setData(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError('Failed to load directory. Is the backend server running?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(pagination.page, pagination.limit, search, sortBy, order);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadData(1, pagination.limit, search, sortBy, order);
  };

  const handleSort = (field) => {
    const newOrder = sortBy === field && order === 'asc' ? 'desc' : 'asc';
    setSortBy(field);
    setOrder(newOrder);
    loadData(pagination.page, pagination.limit, search, field, newOrder);
  };

  const handlePageChange = (newPage) => {
    loadData(newPage, pagination.limit, search, sortBy, order);
  };

  const handleLimitChange = (newLimit) => {
    loadData(1, newLimit, search, sortBy, order);
  };

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <ChevronUp size={13} className="opacity-20" />;
    return order === 'asc'
      ? <ChevronUp size={13} style={{ color: '#60a5fa' }} />
      : <ChevronDown size={13} style={{ color: '#60a5fa' }} />;
  };

  const columns = [
    { key: 'pincode', label: 'Pincode' },
    { key: 'areaName', label: 'Area / Post Office' },
    { key: 'taluk', label: 'Taluk' },
    { key: 'district', label: 'District' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Bangalore Pincode Directory</h2>
          <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>
            Browse and filter all {pagination.total || 441} post office records
          </p>
        </div>

        {/* Filter input + per-page select */}
        <div className="flex items-center gap-2.5">
          <form onSubmit={handleSearch} className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#64748b' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter directory..."
              className="search-input pl-9 pr-3 !py-1.5 !text-xs !rounded-lg focus-ring"
              style={{ width: '180px' }}
            />
          </form>

          <select
            value={pagination.limit}
            onChange={(e) => handleLimitChange(Number(e.target.value))}
            className="search-input !py-1.5 !px-2.5 !text-xs !rounded-lg !w-auto cursor-pointer focus-ring"
            style={{ color: '#cbd5e1' }}
          >
            {ITEMS_PER_PAGE_OPTIONS.map((n) => (
              <option key={n} value={n} style={{ background: '#0f172a' }}>
                {n} / page
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Data Table Container */}
      <div className="glass-card-static overflow-hidden !p-0">
        {error ? (
          <div className="text-center py-12 px-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} onClick={() => handleSort(col.key)}>
                      <div className="flex items-center gap-1.5">
                        <span>{col.label}</span>
                        <SortIcon field={col.key} />
                      </div>
                    </th>
                  ))}
                  <th style={{ width: '70px', textAlign: 'right' }}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: pagination.limit }).map((_, i) => (
                    <tr key={i}>
                      <td><div className="skeleton h-4 w-16 rounded" /></td>
                      <td><div className="skeleton h-4 w-44 rounded" /></td>
                      <td><div className="skeleton h-4 w-28 rounded" /></td>
                      <td><div className="skeleton h-4 w-24 rounded" /></td>
                      <td className="text-right"><div className="skeleton h-5 w-12 ml-auto rounded" /></td>
                    </tr>
                  ))
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length + 1} className="text-center py-12" style={{ color: '#64748b' }}>
                      No matching records found. Try modifying your filter term.
                    </td>
                  </tr>
                ) : (
                  data.map((row) => (
                    <tr
                      key={row.id}
                      className="cursor-pointer group"
                      onClick={() => onViewDetail(row.pincode)}
                    >
                      <td>
                        <span
                          className="font-extrabold text-white text-xs tracking-wider"
                          style={{ fontFamily: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace" }}
                        >
                          {row.pincode}
                        </span>
                      </td>
                      <td>
                        <span className="font-semibold text-slate-200 text-xs">{row.areaName}</span>
                      </td>
                      <td className="text-xs" style={{ color: '#94a3b8' }}>{row.taluk || '—'}</td>
                      <td className="text-xs" style={{ color: '#94a3b8' }}>{row.district}</td>
                      <td className="text-right">
                        <button
                          className="p-1.5 rounded-md transition-all inline-flex items-center gap-1 text-[11px] font-medium text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 focus-ring"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDetail(row.pincode);
                          }}
                          aria-label={`View details for ${row.pincode}`}
                        >
                          <Eye size={13} />
                          <span className="hidden sm:inline">View</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {!error && pagination.totalPages > 0 && (
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 text-xs"
            style={{ borderTop: '1px solid rgba(148, 163, 184, 0.08)' }}
          >
            <p style={{ color: '#64748b' }}>
              Showing {((pagination.page - 1) * pagination.limit) + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} records
            </p>
            <div className="flex items-center gap-1">
              <button
                className="page-btn"
                disabled={pagination.page <= 1}
                onClick={() => handlePageChange(1)}
                title="First Page"
              >
                <ChevronsLeft size={14} />
              </button>
              <button
                className="page-btn"
                disabled={pagination.page <= 1}
                onClick={() => handlePageChange(pagination.page - 1)}
                title="Previous Page"
              >
                <ChevronLeft size={14} />
              </button>

              {/* Numbered Page Buttons */}
              {(() => {
                const pages = [];
                const current = pagination.page;
                const total = pagination.totalPages;
                let start = Math.max(1, current - 2);
                let end = Math.min(total, current + 2);

                if (end - start < 4) {
                  if (start === 1) end = Math.min(total, start + 4);
                  else start = Math.max(1, end - 4);
                }

                for (let i = start; i <= end; i++) {
                  pages.push(
                    <button
                      key={i}
                      className={`page-btn text-xs ${i === current ? 'active' : ''}`}
                      onClick={() => handlePageChange(i)}
                    >
                      {i}
                    </button>
                  );
                }
                return pages;
              })()}

              <button
                className="page-btn"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
                title="Next Page"
              >
                <ChevronRight size={14} />
              </button>
              <button
                className="page-btn"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => handlePageChange(pagination.totalPages)}
                title="Last Page"
              >
                <ChevronsRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
