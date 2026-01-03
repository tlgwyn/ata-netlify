import React from 'react';
import { useData } from '../contexts/DataContext';
import { Link } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const { rides, drivers, clients, updateRide } = useData();

  const today = new Date().toISOString().split('T')[0];
  const todaysRides = rides.filter((ride) => ride.date === today);

  const scheduledRides = todaysRides.filter((ride) => ride.status === 'scheduled');
  const completedRides = todaysRides.filter((ride) => ride.status === 'completed');

  const availableDrivers = drivers.filter((driver) => driver.status === 'available');
  const busyDrivers = drivers.filter((driver) => driver.status === 'busy');

  const incompleteWorkflowRides = rides.filter((ride) => ride.workflowIncomplete);

  const driverTrainingNeeded = incompleteWorkflowRides.reduce((acc, ride) => {
    if (ride.driverId && ride.driverName) {
      if (!acc[ride.driverId]) {
        acc[ride.driverId] = {
          driverName: ride.driverName,
          count: 0,
          rides: [],
        };
      }
      acc[ride.driverId].count++;
      acc[ride.driverId].rides.push(ride);
    }
    return acc;
  }, {} as Record<string, { driverName: string; count: number; rides: typeof rides }>);

  const stats = [
    {
      title: "Today's Rides",
      value: todaysRides.length,
      change: '+12% from yesterday',
      icon: '🚗',
      color: 'bg-blue-500',
    },
    {
      title: 'Active Drivers',
      value: availableDrivers.length + busyDrivers.length,
      change: `${availableDrivers.length} available`,
      icon: '👤',
      color: 'bg-green-500',
    },
    {
      title: 'Total Clients',
      value: clients.length,
      change: '+2 this week',
      icon: '👥',
      color: 'bg-purple-500',
    },
    {
      title: 'Completed Today',
      value: completedRides.length,
      change: `${scheduledRides.length} pending`,
      icon: '✓',
      color: 'bg-yellow-500',
    },
  ];

  const getStatusBadge = (status: string) => {
    const styles = {
      scheduled: 'bg-blue-100 text-blue-800',
      'en-route': 'bg-yellow-100 text-yellow-800',
      'picked-up': 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">All the Above Transportation</h1>
        <p className="text-blue-600 font-medium">Operations Dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center text-2xl`}>
                {stat.icon}
              </div>
            </div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">{stat.title}</h3>
            <p className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Training Alert Section */}
      {Object.keys(driverTrainingNeeded).length > 0 && (
        <div className="bg-orange-50 border-l-4 border-orange-500 rounded-lg shadow mb-8">
          <div className="p-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <span className="text-3xl">⚠️</span>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-lg font-bold text-orange-900 mb-2">
                  Driver Training Alert
                </h3>
                <p className="text-sm text-orange-800 mb-4">
                  The following drivers have completed rides without following the proper workflow (skipping "En Route" or "Picked Up" statuses). Additional training may be needed.
                </p>
                <div className="space-y-3">
                  {Object.entries(driverTrainingNeeded).map(([driverId, data]) => (
                    <div key={driverId} className="bg-white rounded-lg p-4 border border-orange-200">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="font-semibold text-gray-900">{data.driverName}</span>
                          <span className="ml-2 text-sm text-orange-600">
                            {data.count} incomplete workflow{data.count > 1 ? 's' : ''}
                          </span>
                        </div>
                        <Link
                          to="/admin/drivers"
                          className="text-xs bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded transition"
                        >
                          Schedule Training
                        </Link>
                      </div>
                      <div className="text-xs text-gray-600">
                        Most recent: {data.rides[data.rides.length - 1].date} at {data.rides[data.rides.length - 1].pickupTime}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Today's Rides Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Today's Rides</h2>
            <p className="text-sm text-gray-600 mt-1">{today}</p>
          </div>
          <Link
            to="/admin/rides"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            View All Rides
          </Link>
        </div>

        {todaysRides.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="text-lg">No rides scheduled for today</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Client
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pickup → Dropoff
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mileage
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {todaysRides.map((ride) => (
                  <tr key={ride.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {ride.pickupTime}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {ride.clientName}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500 max-w-xs">
                      <div className="truncate">{ride.pickupAddress}</div>
                      <div className="text-gray-400">→</div>
                      <div className="truncate">{ride.dropoffAddress}</div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <select
                        value={ride.driverId || ''}
                        onChange={(e) => {
                          const driverId = e.target.value;
                          const driver = drivers.find((d) => d.id === driverId);
                          updateRide(ride.id, {
                            driverId: driverId || undefined,
                            driverName: driver?.name || undefined,
                          });
                        }}
                        className="text-sm border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="">Unassigned</option>
                        {drivers.map((driver) => (
                          <option key={driver.id} value={driver.id}>
                            {driver.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(
                          ride.status
                        )}`}
                      >
                        {ride.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <input
                        type="number"
                        step="0.1"
                        value={ride.mileage || ''}
                        onChange={(e) =>
                          updateRide(ride.id, { mileage: parseFloat(e.target.value) || undefined })
                        }
                        placeholder="0.0"
                        className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-4 py-4 text-sm max-w-xs">
                      <input
                        type="text"
                        value={ride.notes || ride.specialPayNotes || ''}
                        onChange={(e) => updateRide(ride.id, { notes: e.target.value })}
                        placeholder="Add notes..."
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                      {ride.specialPayNotes && (
                        <div className="text-xs text-blue-600 mt-1">{ride.specialPayNotes}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/rides"
          className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition cursor-pointer"
        >
          <div className="text-4xl mb-4">🚗</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Manage Rides</h3>
          <p className="text-gray-600 text-sm">View and manage all rides</p>
        </Link>

        <Link
          to="/admin/drivers"
          className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition cursor-pointer"
        >
          <div className="text-4xl mb-4">👤</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Driver Management</h3>
          <p className="text-gray-600 text-sm">Manage driver schedules</p>
        </Link>

        <Link
          to="/admin/reports"
          className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition cursor-pointer"
        >
          <div className="text-4xl mb-4">📈</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">View Reports</h3>
          <p className="text-gray-600 text-sm">Generate and view reports</p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
