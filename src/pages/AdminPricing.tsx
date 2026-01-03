import { useState, useEffect } from 'react';
import { DollarSign, Plus, Save, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PricingRule {
  id: string;
  rule_name: string;
  rule_type: string;
  amount: number;
  is_active: boolean;
  description: string | null;
}

export default function AdminPricing() {
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<PricingRule>>({});

  useEffect(() => {
    loadPricingRules();
  }, []);

  const loadPricingRules = async () => {
    try {
      const { data, error } = await supabase
        .from('pricing_rules')
        .select('*')
        .order('rule_type');

      if (error) throw error;
      setRules(data || []);
    } catch (error) {
      console.error('Error loading pricing rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (rule: PricingRule) => {
    setEditing(rule.id);
    setEditValues(rule);
  };

  const cancelEdit = () => {
    setEditing(null);
    setEditValues({});
  };

  const saveEdit = async (id: string) => {
    try {
      const { error } = await supabase
        .from('pricing_rules')
        .update({
          rule_name: editValues.rule_name,
          amount: editValues.amount,
          is_active: editValues.is_active,
          description: editValues.description,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      await loadPricingRules();
      setEditing(null);
      setEditValues({});
    } catch (error) {
      console.error('Error updating pricing rule:', error);
      alert('Failed to update pricing rule');
    }
  };

  const deleteRule = async (id: string) => {
    if (!confirm('Are you sure you want to delete this pricing rule?')) return;

    try {
      const { error } = await supabase
        .from('pricing_rules')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadPricingRules();
    } catch (error) {
      console.error('Error deleting pricing rule:', error);
      alert('Failed to delete pricing rule');
    }
  };

  const addNewRule = async () => {
    try {
      const { error } = await supabase
        .from('pricing_rules')
        .insert({
          rule_name: 'New Rule',
          rule_type: 'base',
          amount: 0,
          is_active: true,
          description: ''
        });

      if (error) throw error;
      await loadPricingRules();
    } catch (error) {
      console.error('Error creating pricing rule:', error);
      alert('Failed to create pricing rule');
    }
  };

  const getRuleTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      base: 'Base Rate',
      per_mile: 'Per Mile',
      per_minute: 'Per Minute',
      wait_time: 'Wait Time',
      wheelchair: 'Wheelchair Accessible',
      after_hours: 'After Hours'
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading pricing rules...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <DollarSign className="w-8 h-8 text-green-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pricing Configuration</h1>
            <p className="text-gray-600">Manage your service rates and pricing rules</p>
          </div>
        </div>
        <button
          onClick={addNewRule}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Rule
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Rule Name</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Type</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Amount</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Status</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Description</th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-gray-50">
                  {editing === rule.id ? (
                    <>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editValues.rule_name || ''}
                          onChange={(e) => setEditValues({ ...editValues, rule_name: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={editValues.rule_type || 'base'}
                          onChange={(e) => setEditValues({ ...editValues, rule_type: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="base">Base Rate</option>
                          <option value="per_mile">Per Mile</option>
                          <option value="per_minute">Per Minute</option>
                          <option value="wait_time">Wait Time</option>
                          <option value="wheelchair">Wheelchair</option>
                          <option value="after_hours">After Hours</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">$</span>
                          <input
                            type="number"
                            step="0.01"
                            value={editValues.amount || 0}
                            onChange={(e) => setEditValues({ ...editValues, amount: parseFloat(e.target.value) })}
                            className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editValues.is_active || false}
                            onChange={(e) => setEditValues({ ...editValues, is_active: e.target.checked })}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">Active</span>
                        </label>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editValues.description || ''}
                          onChange={(e) => setEditValues({ ...editValues, description: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Optional description"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => saveEdit(rule.id)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Save"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Cancel"
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{rule.rule_name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{getRuleTypeLabel(rule.rule_type)}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">${rule.amount.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          rule.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {rule.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{rule.description || '-'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => startEdit(rule)}
                            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteRule(rule.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">How Pricing Works</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Base Rate:</strong> Starting fare for every ride</li>
          <li>• <strong>Per Mile:</strong> Multiplied by distance traveled</li>
          <li>• <strong>Per Minute:</strong> Multiplied by ride duration</li>
          <li>• <strong>Wait Time:</strong> Applied when driver waits for passenger</li>
          <li>• <strong>Wheelchair/After Hours:</strong> Flat fees added when applicable</li>
        </ul>
      </div>
    </div>
  );
}
