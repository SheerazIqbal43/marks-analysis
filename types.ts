
export interface Student {
  id: string;
  name: string;
  marks: number | '';
  section: string;
}

export interface MarkCategory {
  id: string;
  label: string;
  test: (marks: number) => boolean;
}

export interface CategorySummary {
    id: string;
    label: string;
    count: number;
    percentage: number;
    color: string;
}
