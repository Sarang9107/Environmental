'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { datasetService, auditLogService } from '@/lib/db';
import { validateDataFile, calculateExpirationDate } from '@/utils/dataUtils';
import Papa from 'papaparse';
import type { UploadFormData, DataType, SensitivityLevel } from '@/types';

export default function UploadPage() {
  return (
    <ProtectedRoute allowedRoles={['data_provider', 'admin']}>
      <UploadContent />
    </ProtectedRoute>
  );
}

function UploadContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<UploadFormData>({
    name: '',
    description: '',
    dataType: 'air_quality',
    sensitivityLevel: 'public',
    retentionPeriod: 365,
    tags: [],
    file: null,
  });
  const [tagInput, setTagInput] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const validation = validateDataFile(file);
      if (!validation.valid) {
        setError(validation.error || 'Invalid file');
        return;
      }
      setError('');
      setFormData({ ...formData, file });
    }
  };

  const handleAddTag = () => {
    if (tagInput && !formData.tags.includes(tagInput)) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput] });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter(t => t !== tag) });
  };

  const parseFile = (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      if (file.name.endsWith('.json')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            resolve(Array.isArray(data) ? data : [data]);
          } catch (err) {
            reject(new Error('Invalid JSON file'));
          }
        };
        reader.readAsText(file);
      } else {
        Papa.parse(file, {
          header: true,
          complete: (results) => resolve(results.data),
          error: (err) => reject(err),
        });
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.file) return;

    setLoading(true);
    setError('');
    console.log('Starting upload process');

    try {
      console.log('Parsing file');
      // Parse the file
      const parsedData = await parseFile(formData.file);
      console.log('Parsed data length:', parsedData.length);

      if (parsedData.length === 0) {
        throw new Error('File is empty');
      }

      // Get column names
      const columnNames = Object.keys(parsedData[0] || {});
      console.log('Column names:', columnNames);

      // Create dataset
      const createdAt = new Date();
      const expiresAt = calculateExpirationDate(createdAt, formData.retentionPeriod);
      console.log('Creating dataset');

      const datasetId = await datasetService.createDataset({
        name: formData.name,
        description: formData.description,
        dataType: formData.dataType,
        sensitivityLevel: formData.sensitivityLevel,
        owner: user.uid,
        ownerEmail: user.email,
        createdAt,
        retentionPeriod: formData.retentionPeriod,
        expiresAt,
        data: parsedData,
        metadata: {
          rowCount: parsedData.length,
          columnNames,
          fileSize: formData.file.size,
          uploadedFileName: formData.file.name,
        },
        tags: formData.tags,
      });
      console.log('Dataset created with ID:', datasetId);

      console.log('Logging audit');
      // Log the upload
      await auditLogService.createLog({
        action: 'upload',
        userId: user.uid,
        userEmail: user.email,
        userRole: user.role,
        targetResourceId: datasetId,
        targetResourceType: 'dataset',
        details: `Uploaded dataset: ${formData.name} (${parsedData.length} records)`,
        timestamp: new Date(),
        metadata: {
          dataType: formData.dataType,
          sensitivityLevel: formData.sensitivityLevel,
          rowCount: parsedData.length,
        },
      });
      console.log('Audit logged');

      console.log('Redirecting to datasets');
      router.push('/datasets');
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload dataset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upload Dataset</h1>
          <p className="mt-2 text-gray-600">
            Upload environmental data with proper governance controls
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <Input
              label="Dataset Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="e.g., Air Quality Mumbai 2024"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Describe the dataset, its source, and methodology..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Data Type"
                value={formData.dataType}
                onChange={(e) => setFormData({ ...formData, dataType: e.target.value as DataType })}
                required
                options={[
                  { value: 'air_quality', label: 'Air Quality' },
                  { value: 'water_quality', label: 'Water Quality' },
                  { value: 'noise_pollution', label: 'Noise Pollution' },
                  { value: 'emissions', label: 'Emissions' },
                  { value: 'other', label: 'Other' },
                ]}
              />

              <Select
                label="Sensitivity Level"
                value={formData.sensitivityLevel}
                onChange={(e) => setFormData({ ...formData, sensitivityLevel: e.target.value as SensitivityLevel })}
                required
                options={[
                  { value: 'public', label: 'Public - Accessible to all' },
                  { value: 'sensitive', label: 'Sensitive - Restricted access' },
                  { value: 'restricted', label: 'Restricted - Admin only' },
                ]}
              />
            </div>

            <Input
              label="Retention Period (days)"
              type="number"
              min="1"
              max="3650"
              value={formData.retentionPeriod}
              onChange={(e) => setFormData({ ...formData, retentionPeriod: parseInt(e.target.value) })}
              required
              helperText="Data will be automatically deleted after this period"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags
              </label>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Add a tag..."
                />
                <Button type="button" variant="secondary" onClick={handleAddTag}>
                  Add
                </Button>
              </div>
              {formData.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-2 text-primary-600 hover:text-primary-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Upload File <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleFileChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <p className="mt-1 text-sm text-gray-500">
                Supported formats: CSV, JSON (Max 10MB)
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-yellow-900 mb-2">
                Data Governance Notice:
              </h4>
              <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
                <li>Data will be encrypted if marked as sensitive or restricted</li>
                <li>Public users will only see aggregated statistics</li>
                <li>Data will be automatically deleted after the retention period</li>
                <li>All access will be logged for compliance</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <Button type="submit" loading={loading} disabled={!formData.file}>
                Upload Dataset
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.push('/datasets')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
