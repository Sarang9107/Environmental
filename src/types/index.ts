// User roles
export type UserRole = 'admin' | 'data_provider' | 'public_user';

// Data sensitivity levels
export type SensitivityLevel = 'public' | 'sensitive' | 'restricted';

// Data types
export type DataType = 'air_quality' | 'water_quality' | 'noise_pollution' | 'emissions' | 'other';

// User interface
export interface User {
  uid: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  displayName?: string;
}

// Dataset interface
export interface Dataset {
  id: string;
  name: string;
  description: string;
  dataType: DataType;
  sensitivityLevel: SensitivityLevel;
  owner: string; // User UID
  ownerEmail: string;
  createdAt: Date;
  retentionPeriod: number; // in days
  expiresAt: Date;
  data?: any[]; // The actual data rows (optional if dataUrl is provided)
  dataUrl?: string; // URL to fetch data if not embedded
  metadata: {
    rowCount: number;
    columnNames: string[];
    fileSize: number;
    uploadedFileName: string;
  };
  tags?: string[];
}

// Retention rule interface
export interface RetentionRule {
  id: string;
  name: string;
  dataType: DataType;
  retentionDays: number;
  autoDelete: boolean;
  archiveSummary: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Audit log interface
export interface AuditLog {
  id: string;
  action: 'upload' | 'view' | 'delete' | 'update' | 'download' | 'login' | 'logout';
  userId: string;
  userEmail: string;
  userRole: UserRole;
  targetResourceId?: string;
  targetResourceType?: 'dataset' | 'user' | 'retention_rule';
  details: string;
  timestamp: Date;
  ipAddress?: string;
  metadata?: Record<string, any>;
}

// Dashboard statistics
export interface DashboardStats {
  totalDatasets: number;
  totalUsers: number;
  publicDatasets: number;
  sensitiveDatasets: number;
  restrictedDatasets: number;
  recentUploads: number;
  expiringDatasets: number;
  totalDataSize: number;
}

// Chart data
export interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

// Upload form data
export interface UploadFormData {
  name: string;
  description: string;
  dataType: DataType;
  sensitivityLevel: SensitivityLevel;
  retentionPeriod: number;
  tags: string[];
  file: File | null;
}
