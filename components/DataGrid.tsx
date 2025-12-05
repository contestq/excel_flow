import React, { useMemo } from 'react';
import type { RowData, FilterState, SortState } from '../types';
import { Search, FilterX, HelpCircle, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';

interface DataGridProps {
  data: RowData[];
  columns: string[];
  filters: FilterState;
  sortState: SortState;
  onFilterChange: (column: string, value: string) => void;
  onClearFilters: () => void;
  onSort: (column: string) => void;
}

export const DataGrid: React.FC<DataGridProps> = ({ 
  data, 
  columns, 
  filters, 
  sortState,
  onFilterChange,
  onClearFilters,
  onSort
}) => {
  
  // Memoize the header render to avoid heavy re-renders during typing if columns don't change
  const header = useMemo(() => {
    return (
      <thead className="bg-gray-50 sticky top-0 z-10 shadow-sm">
        <tr>
          {columns.map((col, idx) => {
            const isSorted = sortState.column === col;
            const sortDir = sortState.direction;

            return (
              <th 
                key={`${col}-${idx}`} 
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200 min-w-[150px]"
              >
                <div className="flex flex-col gap-2">
                  {/* Clickable Header Title for Sorting */}
                  <div 
                    className="flex items-center justify-between cursor-pointer group hover:text-indigo-600 select-none"
                    onClick={() => onSort(col)}
                    title="Click to sort"
                  >
                    <span className="truncate mr-1">{col}</span>
                    <div className="flex-shrink-0">
                      {isSorted ? (
                        sortDir === 'asc' ? (
                          <ArrowUp size={14} className="text-indigo-600" />
                        ) : (
                          <ArrowDown size={14} className="text-indigo-600" />
                        )
                      ) : (
                        <ArrowUpDown size={14} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </div>
                  </div>

                  {/* Filter Input */}
                  <div className="relative group/input">
                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                      <Search className="h-3.5 w-3.5 text-gray-400 group-focus-within/input:text-indigo-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      placeholder={`Filter...`}
                      title="For text: partial match. For numbers: >10, <100, >=5, <=5, =10"
                      value={filters[col] || ''}
                      onClick={(e) => e.stopPropagation()} // Prevent sort when clicking input
                      onChange={(e) => onFilterChange(col, e.target.value)}
                      className="
                        block w-full pl-8 pr-2 py-1.5 
                        bg-white border border-gray-300 rounded-md 
                        text-xs text-gray-900 placeholder-gray-400 
                        focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500
                        transition-shadow
                      "
                    />
                  </div>
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
    );
  }, [columns, filters, sortState, onFilterChange, onSort]);

  if (columns.length === 0) return null;

  return (
    <div className="flex-1 overflow-hidden flex flex-col bg-white rounded-lg shadow-sm border border-gray-200 mx-6 mb-6">
      <div className="flex justify-between items-center px-4 py-2 bg-white border-b border-gray-100">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>Showing <span className="font-semibold text-gray-900">{data.length}</span> rows</span>
          <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-100" title="Numeric filters supported: > < >= <= =">
             <HelpCircle size={10} />
             <span>Supports {'>'} {'<'} =</span>
          </div>
        </div>
        {Object.keys(filters).length > 0 && (
          <button 
            onClick={onClearFilters}
            className="flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
          >
            <FilterX size={14} />
            Clear Filters
          </button>
        )}
      </div>
      
      <div className="flex-1 overflow-auto relative">
        <table className="min-w-full divide-y divide-gray-200 border-separate border-spacing-0">
          {header}
          <tbody className="bg-white divide-y divide-gray-200">
            {data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-gray-50 transition-colors">
                  {columns.map((col, colIndex) => (
                    <td 
                      key={`${rowIndex}-${colIndex}`} 
                      className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap border-b border-gray-100"
                    >
                       {row[col] !== undefined && row[col] !== null ? String(row[col]) : <span className="text-gray-300 italic">Empty</span>}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Search className="h-8 w-8 text-gray-300" />
                    <p>No results found for the current filters.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};