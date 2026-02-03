'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Loading } from '@/components/Loading';
import { datasetService, auditLogService } from '@/lib/db';
import { anonymizeDataset, aggregateData } from '@/utils/dataUtils';
import type { Dataset } from '@/types';
import Link from 'next/link';

export default function DatasetsPage() {
  return (
    <ProtectedRoute>
      <DatasetsContent />
    </ProtectedRoute>
  );
}

function DatasetsContent() {
  const { user } = useAuth();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [viewingData, setViewingData] = useState<any>(null);

  useEffect(() => {
    loadDatasets();
  }, [user]);

  const loadDatasets = async () => {
    if (!user) return;

    try {
      let data: Dataset[];
      if (user.role === 'admin') {
        data = await datasetService.getDatasets();
      } else if (user.role === 'data_provider') {
        data = await datasetService.getDatasets({ owner: user.uid });
      } else {
        data = await datasetService.getDatasets({ sensitivityLevel: 'public' });
      }
      setDatasets(data);
    } catch (error) {
      console.error('Error loading datasets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewData = async (dataset: Dataset) => {
    setSelectedDataset(dataset);

    // Log the view action
    await auditLogService.createLog({
      action: 'view',
      userId: user!.uid,
      userEmail: user!.email,
      userRole: user!.role,
      targetResourceId: dataset.id,
      targetResourceType: 'dataset',
      details: `Viewed dataset: ${dataset.name}`,
      timestamp: new Date(),
    });

    // Load data if not already loaded
    let data = dataset.data;
    if (!data && dataset.dataUrl) {
      const response = await fetch(dataset.dataUrl);
      data = await response.json();
    }

    // Apply data governance rules
    if (!data) {
      setViewingData(null);
    } else if (user!.role === 'public_user') {
      // Public users only see aggregated data
      const aggregated = aggregateData(data);
      setViewingData(aggregated);
    } else if (user!.role === 'data_provider' && dataset.owner !== user!.uid) {
      // Data providers can only see their own data in full
      const anonymized = anonymizeDataset(data);
      setViewingData(anonymized);
    } else {
      // Admins and dataset owners see full data
      setViewingData(data);
    }
  };

  const handleDelete = async (dataset: Dataset) => {
    if (!confirm(`Are you sure you want to delete "${dataset.name}"?`)) return;

    try {
      await datasetService.deleteDataset(dataset.id);
      
      // Log deletion
      await auditLogService.createLog({
        action: 'delete',
        userId: user!.uid,
        userEmail: user!.email,
        userRole: user!.role,
        targetResourceId: dataset.id,
        targetResourceType: 'dataset',
        details: `Deleted dataset: ${dataset.name}`,
        timestamp: new Date(),
      });

      setDatasets(datasets.filter(d => d.id !== dataset.id));
      setSelectedDataset(null);
      setViewingData(null);
    } catch (error) {
      console.error('Error deleting dataset:', error);
      alert('Failed to delete dataset');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {user?.role === 'admin' ? 'All Datasets' : user?.role === 'data_provider' ? 'My Datasets' : 'Public Datasets'}
            </h1>
            <p className="mt-2 text-gray-600">
              {datasets.length} dataset{datasets.length !== 1 ? 's' : ''} available
            </p>
          </div>
          {user?.role === 'data_provider' && (
            <Link href="/upload">
              <Button>Upload New Dataset</Button>
            </Link>
          )}
        </div>

        <div className="grid gap-6">
          {datasets.map((dataset) => (
            <Card key={dataset.id}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{dataset.name}</h3>
                  <p className="mt-1 text-sm text-gray-600">{dataset.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {dataset.dataType}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      dataset.sensitivityLevel === 'public' ? 'bg-green-100 text-green-800' :
                      dataset.sensitivityLevel === 'sensitive' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {dataset.sensitivityLevel}
                    </span>
                    {dataset.tags?.map((tag) => (
                      <span key={tag} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Owner:</span>
                      <span className="ml-2 text-gray-900">{dataset.ownerEmail}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Records:</span>
                      <span className="ml-2 text-gray-900">{dataset.metadata?.rowCount || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Created:</span>
                      <span className="ml-2 text-gray-900">{dataset.createdAt.toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Expires:</span>
                      <span className="ml-2 text-gray-900">{dataset.expiresAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="ml-4 flex flex-col gap-2">
                  <Button size="sm" onClick={() => handleViewData(dataset)}>
                    View Data
                  </Button>
                  {(user?.role === 'admin' || dataset.owner === user?.uid) && (
                    <Button size="sm" variant="danger" onClick={() => handleDelete(dataset)}>
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {datasets.length === 0 && (
            <Card>
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No datasets</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {user?.role === 'data_provider' ? 'Get started by uploading a dataset.' : 'No datasets available at this time.'}
                </p>
                {user?.role === 'data_provider' && (
                  <div className="mt-6">
                    <Link href="/upload">
                      <Button>Upload Dataset</Button>
                    </Link>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Data Viewer Modal */}
        {selectedDataset && viewingData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">{selectedDataset.name}</h2>
                <button
                  onClick={() => {
                    setSelectedDataset(null);
                    setViewingData(null);
                  }}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 overflow-auto max-h-[calc(90vh-120px)]">
                {user?.role === 'public_user' ? (
                  <div>
                    <p className="text-sm text-gray-600 mb-4">
                      As a public user, you can only view aggregated statistics:
                    </p>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <pre className="text-sm overflow-auto">
                        {JSON.stringify(viewingData, null, 2)}
                      </pre>
                    </div>
                  </div>
                ) : Array.isArray(viewingData) ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          {Object.keys(viewingData[0] || {}).map((key) => (
                            <th key={key} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {viewingData.slice(0, 50).map((row, idx) => (
                          <tr key={idx}>
                            {Object.values(row).map((value: any, i) => (
                              <td key={i} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {String(value)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {viewingData.length > 50 && (
                      <p className="mt-4 text-sm text-gray-500 text-center">
                        Showing first 50 of {viewingData.length} records
                      </p>
                    )}
                  </div>
                ) : (
                  <pre className="text-sm overflow-auto bg-gray-50 p-4 rounded-lg">
                    {JSON.stringify(viewingData, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
