import React, { useMemo } from 'react';
import { useData } from '../contexts/DataContext';

const AdminWeekly: React.FC = () => {
  const { rides, drivers } = useData();

  const getWeekRange = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    return { startOfWeek, endOfWeek };
  };

  const { startOfWeek, endOfWeek } = getWeekRange();

  const weeklyData = useMemo(() => {
    const data = drivers.map((driver) => {
      const driverRides = rides.filter((ride) => {
        const rideDate = new Date(ride.date);
        return (
          ride.driverId === driver.id &&
          ride.status === 'completed' &&
          rideDate >= startOfWeek &&
          rideDate <= endOfWeek
        );
      });

      const totalRides = driverRides.length;
      const totalMiles = driverRides.reduce((sum, ride) => sum + (ride.mileage || 0), 0);
      const payNotes = driverRides
        .filter((r) => r.specialPayNotes)
        .map((r) => r.specialPayNotes)
        .join('; ');

      return {
        driverId: driver.id,
        driverName: driver.name,
        totalRides,
        totalMiles: totalMiles.toFixed(1),
        payNotes,
      };
    });

    return data;
  }, [rides, drivers, startOfWeek, endOfWeek]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">ATA Weekly Driver Summary</h1>
        <p className="text-gray-600">
          Week of {formatDate(startOfWeek)} - {formatDate(endOfWeek)}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Driver Name
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Total Rides Completed
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Total Miles Driven
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Pay Notes
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">
                  Total Pay
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {weeklyData.map((data) => (
                <tr key={data.driverId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {data.driverName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {data.totalRides}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {data.totalMiles} mi
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 max-w-md">
                    {data.payNotes || (
                      <span className="text-gray-400 italic">No special pay notes</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <input
                      type="text"
                      placeholder="$0.00"
                      className="w-32 border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {weeklyData.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <p className="text-lg">No completed rides this week</p>
          </div>
        )}
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Notes for Owner:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Pay notes are automatically compiled from ride details</li>
          <li>• Enter total pay manually for each driver in the "Total Pay" field</li>
          <li>• Review special pay notes for night shifts, holidays, extra stops, etc.</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminWeekly;
