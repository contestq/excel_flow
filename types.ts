export type CellValue = string | number | boolean | null | undefined;

export type RowData = Record<string, CellValue>;

export interface FilterState {
  [key: string]: string;
}

export interface SortState {
  column: string | null;
  direction: 'asc' | 'desc' | null;
}
