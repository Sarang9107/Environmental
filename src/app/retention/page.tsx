'use client';

import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { Loading } from '@/components/Loading';
import { retentionRuleService } from '@/lib/db';
import { useAuth } from '@/lib/AuthContext';
import type { RetentionRule, DataType } from '@/types';

export default function RetentionPage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <RetentionContent />
    </ProtectedRoute>
  );
}

function RetentionContent() {
  const { user } = useAuth();
  const [rules, setRules] = useState<RetentionRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    dataType: 'air_quality' as DataType,
    retentionDays: 365,
    autoDelete: true,
    archiveSummary: false,
  });

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const data = await retentionRuleService.getRules();
      setRules(data);
    } catch (error) {
      console.error('Error loading retention rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const now = new Date();
      const ruleId = await retentionRuleService.createRule({
        ...formData,
        createdBy: user.uid,
        createdAt: now,
        updatedAt: now,
      });

      const newRule: RetentionRule = {
        id: ruleId,
        ...formData,
        createdBy: user.uid,
        createdAt: now,
        updatedAt: now,
      };

      setRules([...rules, newRule]);
      setShowCreateForm(false);
      setFormData({
        name: '',
        dataType: 'air_quality',
        retentionDays: 365,
        autoDelete: true,
        archiveSummary: false,
      });
    } catch (error) {
      console.error('Error creating retention rule:', error);
      alert('Failed to create retention rule');
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this retention rule?')) return;

    try {
      await retentionRuleService.deleteRule(ruleId);
      setRules(rules.filter(r => r.id !== ruleId));
    } catch (error) {
      console.error('Error deleting retention rule:', error);
      alert('Failed to delete retention rule');
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Retention Rules</h1>
            <p className="mt-2 text-gray-600">
              Define data retention policies and automatic deletion rules
            </p>
          </div>
          <Button onClick={() => setShowCreateForm(true)}>
            Create New Rule
          </Button>
        </div>

        <div className="grid gap-6">
          {rules.map((rule) => (
            <Card key={rule.id}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{rule.name}</h3>
                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Data Type:</span>
                      <span className="ml-2 text-gray-900 capitalize">{rule.dataType.replace('_', ' ')}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Retention Period:</span>
                      <span className="ml-2 text-gray-900">{rule.retentionDays} days</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Auto Delete:</span>
                      <span className={`ml-2 font-medium ${rule.autoDelete ? 'text-red-600' : 'text-gray-600'}`}>
                        {rule.autoDelete ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Archive Summary:</span>
                      <span className={`ml-2 font-medium ${rule.archiveSummary ? 'text-green-600' : 'text-gray-600'}`}>
                        {rule.archiveSummary ? 'Yes' : 'No'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Created:</span>
                      <span className="ml-2 text-gray-900">{rule.createdAt.toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Last Updated:</span>
                      <span className="ml-2 text-gray-900">{rule.updatedAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDeleteRule(rule.id)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}

          {rules.length === 0 && (
            <Card>
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No retention rules</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating a retention rule
                </p>
                <div className="mt-6">
                  <Button onClick={() => setShowCreateForm(true)}>
                    Create Retention Rule
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Create Rule Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Create Retention Rule
              </h2>
              <form onSubmit={handleCreateRule} className="space-y-4">
                <Input
                  label="Rule Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Air Quality Data Retention"
                />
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
                <Input
                  label="Retention Period (days)"
                  type="number"
                  min="1"
                  max="3650"
                  value={formData.retentionDays}
                  onChange={(e) => setFormData({ ...formData, retentionDays: parseInt(e.target.value) })}
                  required
                />
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="autoDelete"
                    checked={formData.autoDelete}
                    onChange={(e) => setFormData({ ...formData, autoDelete: e.target.checked })}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="autoDelete" className="ml-2 block text-sm text-gray-900">
                    Enable automatic deletion
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="archiveSummary"
                    checked={formData.archiveSummary}
                    onChange={(e) => setFormData({ ...formData, archiveSummary: e.target.checked })}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="archiveSummary" className="ml-2 block text-sm text-gray-900">
                    Archive summary before deletion
                  </label>
                </div>
                <div className="flex gap-3 mt-6">
                  <Button type="submit">Create Rule</Button>
                  <Button type="button" variant="secondary" onClick={() => setShowCreateForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">How Retention Rules Work:</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Rules define how long data should be kept before deletion</li>
            <li>Auto-delete automatically removes expired data</li>
            <li>Archive summary preserves aggregated statistics</li>
            <li>Rules apply to all datasets of the specified type</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
