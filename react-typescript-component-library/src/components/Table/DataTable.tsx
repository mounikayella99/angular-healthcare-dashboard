import React, { useState, useMemo } from 'react';
import './DataTable.css';

export type SortDirection = 'asc' | 'desc' | null;

export interface Column<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  width?: string;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}

export interface DataTableProps<T extends { id: string | number }> {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
  selectable?: boolean;
  onRowSelect?: (selectedIds: (string | number)[]) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T extends { id: string | number }>({
  columns, data, pageSize = 10, selectable = false,
  onRowSelect, loading = false, emptyMessage = 'No data found'
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<keyof T | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.ceil(data.length / pageSize);

  const handleSort = (key: keyof T) => {
    if (sortKey === key) {
      setSortDir(prev => prev === 'asc' ? 'desc' : prev === 'desc' ? null : 'asc');
      if (sortDir === 'desc') setSortKey(null);
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleRow = (id: string | number) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
    onRowSelect?.(Array.from(next));
  };

  const toggleAll = () => {
    const allIds = paginated.map(r => r.id);
    const allSelected = allIds.every(id => selected.has(id));
    const next = new Set(selected);
    allIds.forEach(id => allSelected ? next.delete(id) : next.add(id));
    setSelected(next);
    onRowSelect?.(Array.from(next));
  };

  return (
    <div className="datatable-wrapper" role="region" aria-label="Data table">
      <table className="datatable" aria-busy={loading}>
        <thead>
          <tr>
            {selectable && (
              <th className="datatable__th datatable__th--check">
                <input type="checkbox" aria-label="Select all rows"
                  checked={paginated.length > 0 && paginated.every(r => selected.has(r.id))}
                  onChange={toggleAll} />
              </th>
            )}
            {columns.map(col => (
              <th key={String(col.key)} className="datatable__th" style={{ width: col.width }}
                aria-sort={sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                {col.sortable ? (
                  <button className="datatable__sort-btn" onClick={() => handleSort(col.key)}>
                    {col.label}
                    <span className="datatable__sort-icon" aria-hidden="true">
                      {sortKey === col.key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ↕'}
                    </span>
                  </button>
                ) : col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={columns.length + (selectable ? 1 : 0)} className="datatable__empty">Loading...</td></tr>
          ) : paginated.length === 0 ? (
            <tr><td colSpan={columns.length + (selectable ? 1 : 0)} className="datatable__empty">{emptyMessage}</td></tr>
          ) : paginated.map(row => (
            <tr key={row.id} className={selected.has(row.id) ? 'datatable__row--selected' : ''}>
              {selectable && (
                <td className="datatable__td">
                  <input type="checkbox" aria-label={`Select row ${row.id}`}
                    checked={selected.has(row.id)} onChange={() => toggleRow(row.id)} />
                </td>
              )}
              {columns.map(col => (
                <td key={String(col.key)} className="datatable__td">
                  {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="datatable__pagination" role="navigation" aria-label="Table pagination">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page">←</button>
          <span>Page {page} of {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} aria-label="Next page">→</button>
        </div>
      )}
    </div>
  );
}
