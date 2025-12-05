import React, { useState, useMemo, useCallback } from 'react';
import { Download, FileSpreadsheet, Trash2 } from 'lucide-react';
import { EmptyState } from './components/EmptyState';
import { DataGrid } from './components/DataGrid';
import { parseExcelFile, exportToExcel } from './utils/excelService';
import type { RowData, FilterState, SortState } from './types';

const App: React.FC = () => {
  const [rawData, setRawData] = useState<RowData[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [filters, setFilters] = useState<FilterState>({});
  const [sortState, setSortState] = useState<SortState>({ column: null, direction: null });
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Derive columns from the first row of data
  const columns = useMemo(() => {
    if (rawData.length === 0) return [];
    return Object.keys(rawData[0]);
  }, [rawData]);

  // Derived filtered and sorted data
  const processedData = useMemo(() => {
    let data = rawData;

    // 1. Filter
    if (Object.keys(filters).length > 0) {
      data = data.filter(row => {
        return Object.entries(filters).every(([key, filterValue]) => {
          if (!filterValue) return true;
          
          const cellValue = row[key];
          const strFilter = String(filterValue).trim();

          // Check for numeric comparison operators: >, <, >=, <=, =
          const operatorMatch = strFilter.match(/^([<>]=?|=)\s*(-?\d+(?:\.\d+)?)$/);

          if (operatorMatch) {
            const operator = operatorMatch[1];
            const filterNum = parseFloat(operatorMatch[2]);
            const cellNum = parseFloat(String(cellValue));

            if (isNaN(cellNum)) return false;

            switch (operator) {
              case '>': return cellNum > filterNum;
              case '>=': return cellNum >= filterNum;
              case '<': return cellNum < filterNum;
              case '<=': return cellNum <= filterNum;
              case '=': return cellNum === filterNum;
              default: return false;
            }
          }
          
          // Default text filtering (case-insensitive partial match)
          const strCell = cellValue !== null && cellValue !== undefined ? String(cellValue).toLowerCase() : "";
          return strCell.includes(strFilter.toLowerCase());
        });
      });
    }

    // 2. Sort
    if (sortState.column && sortState.direction) {
      data = [...data].sort((a, b) => {
        const col = sortState.column!;
        const valA = a[col];
        const valB = b[col];

        if (valA === valB) return 0;
        
        // Handle null/undefined - always push to bottom or top? Let's push to bottom.
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;

        // Numeric Sort
        const numA = Number(valA);
        const numB = Number(valB);

        if (!isNaN(numA) && !isNaN(numB)) {
          return sortState.direction === 'asc' ? numA - numB : numB - numA;
        }

        // String Sort
        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();

        if (strA < strB) return sortState.direction === 'asc' ? -1 : 1;
        if (strA > strB) return sortState.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [rawData, filters, sortState]);

  const handleFileUpload = useCallback(async (file: File) => {
    setIsProcessing(true);
    try {
      const data = await parseExcelFile(file);
      setRawData(data);
      setFileName(file.name);
      setFilters({}); // Reset filters on new file
      setSortState({ column: null, direction: null }); // Reset sort
    } catch (error) {
      console.error("Error parsing file:", error);
      alert("Failed to read the file. Please ensure it is a valid Excel file.");
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleFilterChange = useCallback((column: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [column]: value
    }));
  }, []);

  const handleSort = useCallback((column: string) => {
    setSortState(prev => {
      // Toggle: null -> asc -> desc -> null
      if (prev.column !== column) {
        return { column, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { column, direction: 'desc' };
      }
      return { column: null, direction: null };
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const handleResetFile = useCallback(() => {
    // Reset state immediately without blocking confirmation
    setRawData([]);
    setFileName("");
    setFilters({});
    setSortState({ column: null, direction: null });
  }, []);

  const handleDownload = useCallback(() => {
    if (processedData.length === 0) {
      alert("No data to download.");
      return;
    }
    
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    const newName = fileName ? `filtered-${fileName}` : `data-${timestamp}.xlsx`;
    exportToExcel(processedData, newName);
  }, [processedData, fileName]);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="flex-none bg-white border-b border-gray-200 px-6 py-4 shadow-sm z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-md">
              <FileSpreadsheet size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">Excel Flow</h1>
              <p className="text-xs text-gray-500 font-medium">Viewer & Filter Tool</p>
            </div>
          </div>

          {rawData.length > 0 && (
            <div className="flex items-center gap-3 animate-fade-in">
              <div className="hidden sm:flex flex-col items-end mr-2">
                <span className="text-sm font-medium text-gray-900">{fileName}</span>
                <span className="text-xs text-gray-500">{processedData.length.toLocaleString()} rows</span>
              </div>
              
              <button
                onClick={handleResetFile}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title="Remove File"
              >
                <Trash2 size={20} />
              </button>

              <div className="h-6 w-px bg-gray-200 mx-1"></div>

              <button
                onClick={handleDownload}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition-all active:scale-95"
              >
                <Download size={16} />
                <span className="hidden sm:inline">Export Filtered</span>
                <span className="sm:hidden">Export</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden pt-6">
        {rawData.length === 0 ? (
          <EmptyState onFileUpload={handleFileUpload} isProcessing={isProcessing} />
        ) : (
          <DataGrid 
            data={processedData}
            columns={columns}
            filters={filters}
            sortState={sortState}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
            onSort={handleSort}
          />
        )}
      </main>
    </div>
  );
};

export default App;