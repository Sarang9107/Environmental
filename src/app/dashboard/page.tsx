'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Navigation } from '@/components/Navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card } from '@/components/Card';
import { Loading } from '@/components/Loading';
import { datasetService, auditLogService } from '@/lib/db';
import type { Dataset, DashboardStats } from '@/types';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    console.log('loadData called, user:', user);
    if (!user) {
      console.log('No user, returning');
      setLoading(false);
      return;
    }

    try {
      console.log('User role:', user.role);
      // Load datasets based on role
      let allDatasets: Dataset[];
      if (user.role === 'admin') {
        console.log('Loading all datasets for admin');
        allDatasets = await datasetService.getDatasets();
        console.log('Loaded datasets:', allDatasets.length);
      } else if (user.role === 'data_provider') {
        console.log('Loading datasets for data provider');
        allDatasets = await datasetService.getDatasets({ owner: user.uid });
      } else {
        console.log('Loading public datasets');
        allDatasets = await datasetService.getDatasets({ sensitivityLevel: 'public' });
      }

      setDatasets(allDatasets);

      // Calculate statistics
      const dashboardStats: DashboardStats = {
        totalDatasets: allDatasets.length,
        totalUsers: 0,
        publicDatasets: allDatasets.filter(d => d.sensitivityLevel === 'public').length,
        sensitiveDatasets: allDatasets.filter(d => d.sensitivityLevel === 'sensitive').length,
        restrictedDatasets: allDatasets.filter(d => d.sensitivityLevel === 'restricted').length,
        recentUploads: allDatasets.filter(d => {
          const dayAgo = new Date();
          dayAgo.setDate(dayAgo.getDate() - 7);
          return d.createdAt > dayAgo;
        }).length,
        expiringDatasets: allDatasets.filter(d => {
          const weekFromNow = new Date();
          weekFromNow.setDate(weekFromNow.getDate() + 7);
          return d.expiresAt <= weekFromNow;
        }).length,
        totalDataSize: allDatasets.reduce((sum, d) => sum + (d.metadata?.fileSize || 0), 0),
      };

      console.log('Calculated stats:', dashboardStats);
      setStats(dashboardStats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const sensitivityData = [
    { name: 'Public', value: stats?.publicDatasets || 0, color: '#22c55e' },
    { name: 'Sensitive', value: stats?.sensitiveDatasets || 0, color: '#f59e0b' },
    { name: 'Restricted', value: stats?.restrictedDatasets || 0, color: '#ef4444' },
  ];

  const dataTypeData = datasets.reduce((acc, d) => {
    const existing = acc.find(item => item.name === d.dataType);
    if (existing) {
      existing.value++;
    } else {
      acc.push({ name: d.dataType, value: 1 });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {user?.role === 'admin' && 'Admin Dashboard'}
            {user?.role === 'data_provider' && 'Data Provider Dashboard'}
            {user?.role === 'public_user' && 'Public Dashboard'}
          </h1>
          <p className="mt-2 text-gray-600">
            {user?.role === 'admin' && 'Manage all system resources and view analytics'}
            {user?.role === 'data_provider' && 'View your uploaded datasets and statistics'}
            {user?.role === 'public_user' && 'Explore aggregated environmental data'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
                <svg className="h-6 w-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Datasets</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalDatasets || 0}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Recent Uploads</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.recentUploads || 0}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.expiringDatasets || 0}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Public Datasets</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.publicDatasets || 0}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card title="Data Sensitivity Distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sensitivityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sensitivityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Datasets by Type">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dataTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#22c55e" name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Recent Datasets */}
        <Card title="Recent Datasets">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sensitivity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {datasets.slice(0, 5).map((dataset) => (
                  <tr key={dataset.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {dataset.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dataset.dataType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        dataset.sensitivityLevel === 'public' ? 'bg-green-100 text-green-800' :
                        dataset.sensitivityLevel === 'sensitive' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {dataset.sensitivityLevel}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dataset.createdAt.toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
