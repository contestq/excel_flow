import * as XLSX from 'xlsx';
import { RowData } from '../types';

export const parseExcelFile = (file: File): Promise<RowData[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("File is empty"));
          return;
        }

        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Parse to JSON, treating all cells initially as raw values to preserve precision
        const json = XLSX.utils.sheet_to_json<RowData>(worksheet, {
          defval: "", // Default value for empty cells
        });

        resolve(json);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};

export const exportToExcel = (data: RowData[], fileName: string = 'filtered-data.xlsx') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Filtered Data");
  XLSX.writeFile(workbook, fileName);
};
