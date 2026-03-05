export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
  RECONSTRUCTING = 'RECONSTRUCTING',
  ANALYZING = 'ANALYZING'
}

export interface GeneratedImageResult {
  imageUrl: string | null;
  error?: string;
}

export interface UploadedFile {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export type SymmetryType = 
  | 'radial' 
  | 'mirror' 
  | 'reflection' 
  | 'rotational-90' 
  | 'rotational-180' 
  | 'rotational-360'
  | 'fourfold'
  | 'eightfold'
  | 'custom';

export type KolamType = 
  | 'Aipan'
  | 'Hridaya'
  | 'Jothi'
  | 'Aripan'
  | 'Chowkpurana'
  | 'Muggu'
  | 'Sikku'
  | 'Mandala'
  | 'Alpona';

export type GridType = 
  | 'square'
  | 'triangular'
  | 'hexagonal'
  | 'circular'
  | 'fibonacci';

export type LineStyle = 
  | 'straight'
  | 'bezier'
  | 'interlaced'
  | 'looped'
  | 'maurer'
  | 'rose'
  | 'epicycloid';

export type CentralSymbol = 
  | 'om'
  | 'hexagram'
  | 'diya'
  | 'none';

export interface DetectedKolamParameters {
  radial_symmetry_count?: number;
  bilateral_symmetry?: boolean;
  rotational_symmetry_degrees?: number;
  dot_count_total?: number;
  dots_per_arm?: number;
  grid_type?: GridType;
  grid_rows?: number;
  grid_columns?: number;
  number_of_petals?: number;
  number_of_layers?: number;
  scallop_edges_present?: boolean;
  line_style?: LineStyle;
  smoothness_level?: number;
  closure?: 'open' | 'perfectly closed loops';
  central_symbol?: CentralSymbol;
  outer_border?: boolean;
  zigzag_border?: boolean;
}

export interface KolamAnalysisResult {
  kolamType: KolamType;
  detectedInputs: DetectedKolamParameters;
}

export interface MathematicalConstraints {
  dotCount: number;
  gridSize: string; // e.g., "5x5", "7x3", "8x8-diagonal"
  symmetryType: SymmetryType;
  petalCount: number;
}

export interface ReconstructionRequest {
  refinedImageBase64: string;
  mimeType: string;
  constraints: MathematicalConstraints;
  detectedParams?: DetectedKolamParameters;
}

// Dynamic Field Selection Types
export type FieldType = 'number' | 'string' | 'boolean';

export interface DynamicField {
  name: string;
  type: FieldType;
  allowedValues?: string[] | number[];
  recommendedRange?: string;
  defaultValue?: any;
}

export interface KolamFieldSchema {
  kolamType: KolamType;
  fields: {
    required: DynamicField[];
    optional: DynamicField[];
    universal?: {
      center_symbol?: {
        type: string;
        allowedValues: string[];
      };
    };
  };
}