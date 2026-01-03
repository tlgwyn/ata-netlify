import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';

const AdminReports: React.FC = () => {
  const { rides, drivers, clients } = useData();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredRides = rides.filter((ride) => {
    if (!startDate && !endDate) return true;
    if (startDate && ride.date < startDate) return false;
    if (endDate && ride.date > endDate) return false;
    return true;
  });

  const completedRides = filteredRides.filter((r) => r.status === 'completed');
  const cancelledRides = filteredRides.filter((r) => r.status === 'cancelled');
  const scheduledRides = filteredRides.filter((r) => r.status === 'scheduled');

  const totalMileage = completedRides.reduce((sum, ride) => sum + (ride.mileage || 0), 0);
  const averageMileage =
    completedRides.length > 0 ? totalMileage / completedRides.length : 0;

  const clientRideCount = clients.map((client) => ({
    name: client.name,
    count: filteredRides.filter((r) => r.clientId === client.id).length,
    completed: filteredRides.filter(
      (r) => r.clientId === client.id && r.status === 'completed'
    ).length,
    revenue: filteredRides
      .filter((r) => r.clientId === client.id && r.status === 'completed')
      .reduce((sum) => sum + client.billingRate, 0),
  }));

  const driverRideCount = drivers.map((driver) => ({
    name: driver.name,
    count: filteredRides.filter((r) => r.driverId === driver.id).length,
    completed: filteredRides.filter(
      (r) => r.driverId === driver.id && r.status === 'completed'
    ).length,
  }));

  const totalRevenue = clientRideCount.reduce((sum, client) => sum + client.revenue, 0);

  const cancellationReasons = cancelledRides.reduce((acc, ride) => {
    const reason = ride.cancellationReason || 'No reason provided';
    acc[reason] = (acc[reason] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const handleExport = () => {
    const reportData = {
      dateRange: {
        start: startDate || 'All time',
        end: endDate || 'Present',
      },
      summary: {
        totalRides: filteredRides.length,
        completedRides: completedRides.length,
        cancelledRides: cancelledRides.length,
        scheduledRides: scheduledRides.length,
        totalMileage: totalMileage.toFixed(2),
        averageMileage: averageMileage.toFixed(2),
        totalRevenue: totalRevenue.toFixed(2),
      },
      clientStats: clientRideCount,
      driverStats: driverRideCount,
      cancellationReasons,
    };

    const dataStr = JSON.stringify(reportData, null, 2);
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
    const exportFileDefaultName = `saferide-report-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Reports & Analytics</h1>
        <p className="text-gray-600">View detailed performance metrics and insights</p>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Date Range Filter</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end space-x-2">
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
            >
              Clear
            </button>
            <button
              onClick={handleExport}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
            >
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm font-medium">Total Rides</p>
            <span className="text-2xl">🚗</span>
          </div>
          <p className="text-3xl font-bold text-gray-800">{filteredRides.length}</p>
          <p className="text-sm text-gray-600 mt-1">
            {completedRides.length} completed
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm font-medium">Completion Rate</p>
            <span className="text-2xl">✓</span>
          </div>
          <p className="text-3xl font-bold text-green-600">
            {filteredRides.length > 0
              ? ((completedRides.length / filteredRides.length) * 100).toFixed(1)
              : 0}
            %
          </p>
          <p className="text-sm text-gray-600 mt-1">
            {cancelledRides.length} cancelled
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm font-medium">Total Mileage</p>
            <span className="text-2xl">📏</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">
            {totalMileage.toFixed(1)} mi
          </p>
          <p className="text-sm text-gray-600 mt-1">
            {averageMileage.toFixed(1)} avg per ride
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-3xl font-bold text-green-600">
            ${totalRevenue.toFixed(2)}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            From completed rides
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Client Statistics */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Client Statistics</h2>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="pb-3 text-left text-sm font-semibold text-gray-700">Client</th>
                    <th className="pb-3 text-right text-sm font-semibold text-gray-700">Total</th>
                    <th className="pb-3 text-right text-sm font-semibold text-gray-700">Completed</th>
                    <th className="pb-3 text-right text-sm font-semibold text-gray-700">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {clientRideCount
                    .sort((a, b) => b.count - a.count)
                    .map((client, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="py-3 text-sm text-gray-900">{client.name}</td>
                        <td className="py-3 text-sm text-gray-900 text-right">{client.count}</td>
                        <td className="py-3 text-sm text-gray-900 text-right">
                          {client.completed}
                        </td>
                        <td className="py-3 text-sm text-green-600 font-semibold text-right">
                          ${client.revenue.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Driver Statistics */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Driver Statistics</h2>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="pb-3 text-left text-sm font-semibold text-gray-700">Driver</th>
                    <th className="pb-3 text-right text-sm font-semibold text-gray-700">Total</th>
                    <th className="pb-3 text-right text-sm font-semibold text-gray-700">Completed</th>
                    <th className="pb-3 text-right text-sm font-semibold text-gray-700">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {driverRideCount
                    .sort((a, b) => b.count - a.count)
                    .map((driver, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="py-3 text-sm text-gray-900">{driver.name}</td>
                        <td className="py-3 text-sm text-gray-900 text-right">{driver.count}</td>
                        <td className="py-3 text-sm text-gray-900 text-right">
                          {driver.completed}
                        </td>
                        <td className="py-3 text-sm text-blue-600 font-semibold text-right">
                          {driver.count > 0
                            ? ((driver.completed / driver.count) * 100).toFixed(0)
                            : 0}
                          %
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Ride Status Distribution */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Ride Status Distribution</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Completed</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {completedRides.length} rides
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full"
                    style={{
                      width: `${
                        filteredRides.length > 0
                          ? (completedRides.length / filteredRides.length) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Scheduled</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {scheduledRides.length} rides
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full"
                    style={{
                      width: `${
                        filteredRides.length > 0
                          ? (scheduledRides.length / filteredRides.length) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Cancelled</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {cancelledRides.length} rides
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-red-500 h-3 rounded-full"
                    style={{
                      width: `${
                        filteredRides.length > 0
                          ? (cancelledRides.length / filteredRides.length) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cancellation Reasons */}
        {cancelledRides.length > 0 && (
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Cancellation Reasons</h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {Object.entries(cancellationReasons)
                  .sort((a, b) => b[1] - a[1])
                  .map(([reason, count], index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm text-gray-700">{reason}</span>
                      <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReports;
