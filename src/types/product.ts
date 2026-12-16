export type ContentStatus = 'confirmed' | 'partial' | 'unknown';
export type PublicationStatus = 'published' | 'needs-review' | 'draft';
export type ProductSource = 'local-workbook' | 'alibaba-export' | 'merged' | 'pdf-catalog' | 'folder-archive';

export interface ProductProvenance {
  source: ProductSource;
  sourceFile?: string;
  alibabaProductId?: string;
  lastSyncedAt?: string;
  reviewReason?: string;
}

export interface Product {
  id: string;
  slug: string;
  sourceCategory: string;
  category: string;
  brand?: 'Sea-Doo' | 'Yamaha' | 'Kawasaki' | string;
  reference: string;
  referenceType: 'numeric' | 'text';
  referenceNumbers: string[];
  legacyReferences?: string[];
  referenceSuffix?: string;
  redirectTo?: string;
  catalogReferences?: string[];
  catalogPages?: number[];
  catalogImageNote?: string;
  catalogSource?: { file: string; reviewedAt: string };
  name: string;
  sourceName: string;
  englishNameConfidence: ContentStatus;
  price?: string;
  images: string[];
  pdfPage?: number;
  specifications?: Array<{ label: string; value: string }>;
  fitment?: Array<{ brand?: string; model?: string; year?: string; engine?: string }>;
  installation?: {
    summary?: string;
    difficulty?: 'Easy' | 'Intermediate' | 'Professional installation recommended';
    tools?: string[];
    steps?: string[];
    notes?: string[];
    image?: string;
    videoUrl?: string;
    pdfUrl?: string;
  };
  description?: string;
  alibabaTitle?: string;
  alibabaUrl?: string;
  alibabaProductId?: string;
  featured?: boolean;
  newArrival?: boolean;
  publicationStatus: PublicationStatus;
  provenance: ProductProvenance;
  status: ContentStatus;
}
