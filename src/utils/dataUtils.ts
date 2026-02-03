import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'default-key-change-in-production';

/**
 * Encrypt sensitive data
 */
export function encryptData(data: string): string {
  try {
    return CryptoJS.AES.encrypt(data, ENCRYPTION_KEY).toString();
  } catch (error) {
    console.error('Encryption error:', error);
    return data;
  }
}

/**
 * Decrypt sensitive data
 */
export function decryptData(encryptedData: string): string {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Decryption error:', error);
    return encryptedData;
  }
}

/**
 * Anonymize dataset for public users
 * Removes sensitive fields and aggregates data
 */
export function anonymizeDataset(data: any[]): any[] {
  if (!data || data.length === 0) return [];

  // Fields to remove for anonymization
  const sensitiveFields = [
    'email',
    'phone',
    'address',
    'name',
    'owner',
    'location',
    'coordinates',
    'lat',
    'lng',
    'latitude',
    'longitude',
    'company',
    'facility',
  ];

  return data.map((row) => {
    const anonymizedRow = { ...row };
    
    // Remove sensitive fields
    sensitiveFields.forEach((field) => {
      if (field in anonymizedRow) {
        delete anonymizedRow[field];
      }
    });

    // Generalize numeric fields (round to nearest 10)
    Object.keys(anonymizedRow).forEach((key) => {
      if (typeof anonymizedRow[key] === 'number' && !key.toLowerCase().includes('id')) {
        anonymizedRow[key] = Math.round(anonymizedRow[key] / 10) * 10;
      }
    });

    return anonymizedRow;
  });
}

/**
 * Aggregate data for public display
 * Returns summary statistics instead of raw data
 */
export function aggregateData(data: any[]): Record<string, any> {
  if (!data || data.length === 0) return {};

  const aggregated: Record<string, any> = {
    totalRecords: data.length,
    summary: {},
  };

  // Get all numeric fields
  const numericFields = Object.keys(data[0] || {}).filter((key) => {
    return typeof data[0][key] === 'number';
  });

  // Calculate statistics for numeric fields
  numericFields.forEach((field) => {
    const values = data.map((row) => row[field]).filter((v) => typeof v === 'number');
    
    if (values.length > 0) {
      aggregated.summary[field] = {
        min: Math.min(...values),
        max: Math.max(...values),
        avg: values.reduce((a, b) => a + b, 0) / values.length,
        count: values.length,
      };
    }
  });

  return aggregated;
}

/**
 * Mask sensitive fields in dataset
 */
export function maskSensitiveFields(data: any[], fields: string[]): any[] {
  return data.map((row) => {
    const maskedRow = { ...row };
    fields.forEach((field) => {
      if (field in maskedRow) {
        maskedRow[field] = '***REDACTED***';
      }
    });
    return maskedRow;
  });
}

/**
 * Check if data has expired based on retention period
 */
export function isDataExpired(createdAt: Date, retentionDays: number): boolean {
  const expirationDate = new Date(createdAt);
  expirationDate.setDate(expirationDate.getDate() + retentionDays);
  return new Date() > expirationDate;
}

/**
 * Calculate expiration date
 */
export function calculateExpirationDate(createdAt: Date, retentionDays: number): Date {
  const expirationDate = new Date(createdAt);
  expirationDate.setDate(expirationDate.getDate() + retentionDays);
  return expirationDate;
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validate CSV/JSON file
 */
export function validateDataFile(file: File): { valid: boolean; error?: string } {
  const validTypes = ['text/csv', 'application/json', 'application/vnd.ms-excel'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!validTypes.includes(file.type) && !file.name.endsWith('.csv') && !file.name.endsWith('.json')) {
    return { valid: false, error: 'Only CSV and JSON files are allowed' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'File size must be less than 10MB' };
  }

  return { valid: true };
}
