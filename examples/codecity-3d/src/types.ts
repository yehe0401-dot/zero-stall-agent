export interface RawFileEntry {
  path: string;
  size: number;
  lines?: number;
}

export interface CityDataset {
  repoName: string;
  generatedAt: string;
  totalFiles: number;
  totalBytes: number;
  files: RawFileEntry[];
}

export interface CityBuilding {
  id: string;
  name: string;
  path: string;
  district: string;
  ext: string;
  language: string;
  color: string;
  size: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
}

export interface CityDistrict {
  name: string;
  color: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  fileCount: number;
  totalBytes: number;
}

export interface CityLayout {
  repoName: string;
  buildings: CityBuilding[];
  districts: CityDistrict[];
  languages: Record<string, { count: number; bytes: number; color: string }>;
  bounds: { width: number; depth: number; maxHeight: number };
}
