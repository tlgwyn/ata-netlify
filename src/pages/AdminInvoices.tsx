import { useState, useEffect } from 'react';
import { FileText, Plus, Eye, Send, DollarSign, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Invoice {
  id: string;
  invoice_number: string;
  client_id: string;
  issue_date: string;
  due_date: string;
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  notes: string | null;
  clients: {
    name: string;
  };
}

interface Client {
  id: string;
  name: string;
}

interface Ride {
  id: string;
  date: string;
  pickup_address: string;
  dropoff_address: string;
  price: number | null;
}

export default function AdminInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [unbilledRides, setUnbilledRides] = useState<Ride[]>([]);
  const [selectedRides, setSelectedRides] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadInvoices();
    loadClients();
  }, []);

  const loadInvoices = async () => {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select(`
          *,
          clients (
            name
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvoices(data || []);
    } catch (error) {
      console.error('Error loading invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('id, name')
        .eq('status', 'active')
        .order('name');

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  const loadUnbilledRides = async (clientId: string, startDate: string, endDate: string) => {
    if (!clientId || !startDate || !endDate) return;

    try {
      const { data, error } = await supabase
        .from('rides')
        .select('id, date, pickup_address, dropoff_address, price')
        .eq('client_id', clientId)
        .eq('status', 'completed')
        .gte('date', startDate)
        .lte('date', endDate)
        .is('price', null);

      if (error) throw error;

      const ridesWithoutInvoice = data || [];
      setUnbilledRides(ridesWithoutInvoice);
    } catch (error) {
      console.error('Error loading unbilled rides:', error);
    }
  };

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    if (clientId && dateRange.start && dateRange.end) {
      loadUnbilledRides(clientId, dateRange.start, dateRange.end);
    }
  };

  const handleDateRangeChange = (field: 'start' | 'end', value: string) => {
    const newRange = { ...dateRange, [field]: value };
    setDateRange(newRange);
    if (selectedClientId && newRange.start && newRange.end) {
      loadUnbilledRides(selectedClientId, newRange.start, newRange.end);
    }
  };

  const toggleRideSelection = (rideId: string) => {
    const newSelection = new Set(selectedRides);
    if (newSelection.has(rideId)) {
      newSelection.delete(rideId);
    } else {
      newSelection.add(rideId);
    }
    setSelectedRides(newSelection);
  };

  const generateInvoice = async () => {
    if (!selectedClientId || selectedRides.size === 0) {
      alert('Please select a client and at least one ride');
      return;
    }

    try {
      const { data: lastInvoice } = await supabase
        .from('invoices')
        .select('invoice_number')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      let nextNumber = 1;
      if (lastInvoice?.invoice_number) {
        const match = lastInvoice.invoice_number.match(/INV-(\d+)/);
        if (match) {
          nextNumber = parseInt(match[1]) + 1;
        }
      }

      const invoiceNumber = `INV-${nextNumber.toString().padStart(4, '0')}`;

      const selectedRidesList = unbilledRides.filter(r => selectedRides.has(r.id));
      const subtotal = selectedRidesList.reduce((sum, ride) => sum + (ride.price || 0), 0);
      const tax = subtotal * 0.0;
      const total = subtotal + tax;

      const issueDate = new Date().toISOString().split('T')[0];
      const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber,
          client_id: selectedClientId,
          issue_date: issueDate,
          due_date: dueDate,
          subtotal,
          tax,
          total,
          status: 'draft'
        })
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      const invoiceItems = selectedRidesList.map(ride => ({
        invoice_id: invoice.id,
        ride_id: ride.id,
        description: `${ride.date} - ${ride.pickup_address} to ${ride.dropoff_address}`,
        amount: ride.price || 0
      }));

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(invoiceItems);

      if (itemsError) throw itemsError;

      alert(`Invoice ${invoiceNumber} created successfully!`);
      setShowCreateModal(false);
      setSelectedClientId('');
      setDateRange({ start: '', end: '' });
      setUnbilledRides([]);
      setSelectedRides(new Set());
      loadInvoices();
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Failed to create invoice');
    }
  };

  const updateInvoiceStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('invoices')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      loadInvoices();
    } catch (error) {
      console.error('Error updating invoice status:', error);
      alert('Failed to update invoice status');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-700',
      sent: 'bg-blue-100 text-blue-700',
      paid: 'bg-green-100 text-green-700',
      overdue: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-500'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading invoices...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileText className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
            <p className="text-gray-600">Generate and manage client invoices</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Invoice
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Outstanding</div>
          <div className="text-2xl font-bold text-gray-900">
            ${invoices.filter(i => i.status !== 'paid' && i.status !== 'cancelled').reduce((sum, inv) => sum + inv.total, 0).toFixed(2)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Paid This Month</div>
          <div className="text-2xl font-bold text-green-600">
            ${invoices.filter(i => i.status === 'paid').reduce((sum, inv) => sum + inv.total, 0).toFixed(2)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Overdue</div>
          <div className="text-2xl font-bold text-red-600">
            {invoices.filter(i => i.status === 'overdue').length}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Invoices</div>
          <div className="text-2xl font-bold text-gray-900">
            {invoices.length}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Invoice #</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Client</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Issue Date</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Due Date</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Amount</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Status</th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{invoice.invoice_number}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{invoice.clients.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(invoice.issue_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(invoice.due_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">${invoice.total.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status)}`}>
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {invoice.status === 'draft' && (
                        <button
                          onClick={() => updateInvoiceStatus(invoice.id, 'sent')}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Mark as Sent"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      )}
                      {(invoice.status === 'sent' || invoice.status === 'overdue') && (
                        <button
                          onClick={() => updateInvoiceStatus(invoice.id, 'paid')}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Mark as Paid"
                        >
                          <DollarSign className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Create New Invoice</h2>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Client
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => handleClientChange(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a client...</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>{client.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => handleDateRangeChange('start', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => handleDateRangeChange('end', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {unbilledRides.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Rides to Invoice ({selectedRides.size} selected)
                  </label>
                  <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
                    {unbilledRides.map((ride) => (
                      <label
                        key={ride.id}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedRides.has(ride.id)}
                          onChange={() => toggleRideSelection(ride.id)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {new Date(ride.date).toLocaleDateString()} - ${ride.price?.toFixed(2) || '0.00'}
                          </div>
                          <div className="text-xs text-gray-600">
                            {ride.pickup_address} → {ride.dropoff_address}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {unbilledRides.length === 0 && selectedClientId && dateRange.start && dateRange.end && (
                <div className="text-center py-8 text-gray-500">
                  No unbilled rides found for this client in the selected date range.
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setSelectedClientId('');
                  setDateRange({ start: '', end: '' });
                  setUnbilledRides([]);
                  setSelectedRides(new Set());
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={generateInvoice}
                disabled={selectedRides.size === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Generate Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
