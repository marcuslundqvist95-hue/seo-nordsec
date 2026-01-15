
export interface ProductInput {
  type: 'url' | 'photo' | 'text';
  content: string;
  imageFile?: File;
}

export interface ProductSpecifications {
  external: { height: string; width: string; depth: string };
  internal: { height: string; width: string; depth: string };
  interior: string;
  lockType: string;
}

export interface CompetitorInfo {
  retailerName: string;
  price: string;
  url: string;
}

export interface SEOOutput {
  sku: string;
  productTitle: string;
  h1: string;
  description: string;
  specifications: ProductSpecifications;
  weightGram: number;
  metaTitle: string;
  metaDescription: string;
  tags: string[];
  timestamp: number;
  competitorInfo?: CompetitorInfo[];
  sources?: { web: { uri: string; title: string } }[];
}

export interface AppState {
  isProcessing: boolean;
  inputs: ProductInput[];
  results: SEOOutput[];
  error: string | null;
}
