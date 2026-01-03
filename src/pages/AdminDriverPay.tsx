import { useState, useEffect } from 'react';
import { Wallet, Calendar, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Driver {
  id: string;
  name: string;
}

interface DriverPayReport {
  driver_id: string;
  driver_name: string;
  total_rides: number;
  total_miles: number;
  total_minutes: number;
  total_revenue: number;
  driver_pay: number;
}

export default function AdminDriverPay() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [reports, setReports] = useState<DriverPayReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [payRate, setPayRate] = useState(0.7);

  useEffect(() => {
    loadDrivers();
  }, []);

  useEffect(() => {
    if (drivers.length > 0) {
      generateReports();
    }
  }, [drivers, dateRange, payRate]);

  const loadDrivers = async () => {
    try {
      const { data, error } = await supabase
        .from('drivers')
        .select('id, name')
        .eq('status', 'active')
        .order('name');

      if (error) throw error;
      setDrivers(data || []);
    } catch (error) {
      console.error('Error loading drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateReports = async () => {
    try {
      const reportsData: DriverPayReport[] = [];

      for (const driver of drivers) {
        const { data: rides, error } = await supabase
          .from('rides')
          .select('price, distance_miles, duration_minutes')
          .eq('driver_id', driver.id)
          .eq('status', 'completed')
          .gte('date', dateRange.start)
          .lte('date', dateRange.end);

        if (error) throw error;

        const totalRides = rides?.length || 0;
        const totalMiles = rides?.reduce((sum, ride) => sum + (ride.distance_miles || 0), 0) || 0;
        const totalMinutes = rides?.reduce((sum, ride) => sum + (ride.duration_minutes || 0), 0) || 0;
        const totalRevenue = rides?.reduce((sum, ride) => sum + (ride.price || 0), 0) || 0;
        const driverPay = totalRevenue * payRate;

        reportsData.push({
          driver_id: driver.id,
          driver_name: driver.name,
          total_rides: totalRides,
          total_miles: totalMiles,
          total_minutes: totalMinutes,
          total_revenue: totalRevenue,
          driver_pay: driverPay
        });
      }

      setReports(reportsData.sort((a, b) => b.driver_pay - a.driver_pay));
    } catch (error) {
      console.error('Error generating reports:', error);
    }
  };

  const exportToCSV = () => {
    const headers = ['Driver', 'Total Rides', 'Total Miles', 'Total Minutes', 'Total Revenue', 'Driver Pay'];
    const rows = reports.map(r => [
      r.driver_name,
      r.total_rides,
      r.total_miles.toFixed(2),
      r.total_minutes,
      r.total_revenue.toFixed(2),
      r.driver_pay.toFixed(2)
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `driver-pay-report-${dateRange.start}-to-${dateRange.end}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalDriverPay = reports.reduce((sum, report) => sum + report.driver_pay, 0);
  const totalRides = reports.reduce((sum, report) => sum + report.total_rides, 0);
  const totalRevenue = reports.reduce((sum, report) => sum + report.total_revenue, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading driver pay reports...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Wallet className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Driver Pay Reports</h1>
            <p className="text-gray-600">Calculate and track driver earnings</p>
          </div>
        </div>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              End Date
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Driver Pay Rate
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={payRate}
                onChange={(e) => setPayRate(parseFloat(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="text-gray-600">({(payRate * 100).toFixed(0)}%)</span>
            </div>
          </div>
          <div className="flex items-end">
            <button
              onClick={generateReports}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Generate Reports
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Driver Pay</div>
          <div className="text-2xl font-bold text-blue-600">
            ${totalDriverPay.toFixed(2)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Revenue</div>
          <div className="text-2xl font-bold text-gray-900">
            ${totalRevenue.toFixed(2)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Total Rides</div>
          <div className="text-2xl font-bold text-gray-900">
            {totalRides}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-sm text-gray-600 mb-1">Company Revenue</div>
          <div className="text-2xl font-bold text-green-600">
            ${(totalRevenue - totalDriverPay).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Driver</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Rides</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Miles</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Minutes</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Revenue</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Driver Pay</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">Avg/Ride</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reports.map((report) => (
                <tr key={report.driver_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{report.driver_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{report.total_rides}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{report.total_miles.toFixed(1)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{report.total_minutes}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">${report.total_revenue.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-blue-600">${report.driver_pay.toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    ${report.total_rides > 0 ? (report.driver_pay / report.total_rides).toFixed(2) : '0.00'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">How Driver Pay Works</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Drivers receive a percentage of the total revenue from each ride</li>
          <li>• The pay rate can be adjusted above ({(payRate * 100).toFixed(0)}% currently)</li>
          <li>• Only completed rides are included in the calculations</li>
          <li>• Reports can be exported to CSV for payroll processing</li>
        </ul>
      </div>
    </div>
  );
}
