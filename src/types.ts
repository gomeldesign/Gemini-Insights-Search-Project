export interface SearchResult {
  answer: string;
  sources: Source[];
}

export interface Source {
  title: string;
  url: string;
  snippet: string;
}
