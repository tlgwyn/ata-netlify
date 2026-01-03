import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

const DriverView: React.FC = () => {
  const { user, logout } = useAuth();
  const { rides, updateRide } = useData();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const myRides = rides
    .filter((ride) => ride.driverId === user?.id && ride.date === selectedDate)
    .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime));

  const handleStatusUpdate = (rideId: string, newStatus: string) => {
    updateRide(rideId, { status: newStatus as any });
  };

  const getStatusColor = (status: string) => {
    const colors = {
      scheduled: 'bg-blue-500',
      'en-route': 'bg-yellow-500',
      'picked-up': 'bg-purple-500',
      completed: 'bg-green-500',
      cancelled: 'bg-red-500',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500';
  };

  const getNextStatus = (currentStatus: string) => {
    const statusFlow: Record<string, string> = {
      scheduled: 'en-route',
      'en-route': 'picked-up',
      'picked-up': 'completed',
      completed: 'completed',
    };
    return statusFlow[currentStatus] || currentStatus;
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      scheduled: 'Start Trip',
      'en-route': 'Passenger Picked Up',
      'picked-up': 'Complete Trip',
      completed: 'Completed',
    };
    return labels[status] || status;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-blue-700 text-white p-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-blue-700 font-bold text-xl">
                {user?.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-xl font-bold">ATA Transport - Driver Portal</h1>
                <p className="text-blue-100 text-sm">{user?.name}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition"
            >
              Logout
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-100 mb-2">Select Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-4 py-2 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-4">
        {/* Summary Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Today's Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{myRides.length}</p>
              <p className="text-sm text-gray-600">Total Rides</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">
                {myRides.filter((r) => r.status === 'completed').length}
              </p>
              <p className="text-sm text-gray-600">Completed</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-600">
                {myRides.filter((r) => r.status === 'en-route' || r.status === 'picked-up').length}
              </p>
              <p className="text-sm text-gray-600">In Progress</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">
                {myRides.filter((r) => r.status === 'scheduled').length}
              </p>
              <p className="text-sm text-gray-600">Upcoming</p>
            </div>
          </div>
        </div>

        {/* Rides List */}
        {myRides.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🚗</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Rides Scheduled</h3>
            <p className="text-gray-600">You have no rides assigned for this date.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {myRides.map((ride) => (
              <div key={ride.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                {/* Status Bar */}
                <div className={`${getStatusColor(ride.status)} h-2`}></div>

                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-2xl font-bold text-gray-800">
                          {ride.pickupTime}
                        </span>
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            ride.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : ride.status === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : ride.status === 'en-route' || ride.status === 'picked-up'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {ride.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{ride.clientName}</p>
                    </div>
                  </div>

                  {/* Passenger Info */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-xl">👤</span>
                      <span className="font-semibold text-gray-800">{ride.passengerName}</span>
                    </div>
                    {ride.passengerPhone && (
                      <a
                        href={`tel:${ride.passengerPhone}`}
                        className="flex items-center space-x-2 text-blue-600 hover:text-blue-800"
                      >
                        <span>📞</span>
                        <span className="text-sm">{ride.passengerPhone}</span>
                      </a>
                    )}
                  </div>

                  {/* Route Information */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-start">
                      <div className="flex flex-col items-center mr-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <div className="w-0.5 h-8 bg-gray-300"></div>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">PICKUP</p>
                        <p className="text-sm font-medium text-gray-800">{ride.pickupAddress}</p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="flex flex-col items-center mr-3">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">DROPOFF</p>
                        <p className="text-sm font-medium text-gray-800">{ride.dropoffAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Timestamps */}
                  {(ride.enRouteAt || ride.pickedUpAt || ride.completedAt) && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                      <p className="text-xs font-semibold text-blue-800 mb-2">TRIP TIMELINE</p>
                      <div className="space-y-1">
                        {ride.enRouteAt && (
                          <div className="flex justify-between text-sm">
                            <span className="text-blue-700">Started:</span>
                            <span className="text-blue-900 font-medium">
                              {new Date(ride.enRouteAt).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        )}
                        {ride.pickedUpAt && (
                          <div className="flex justify-between text-sm">
                            <span className="text-blue-700">Picked Up:</span>
                            <span className="text-blue-900 font-medium">
                              {new Date(ride.pickedUpAt).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        )}
                        {ride.completedAt && (
                          <div className="flex justify-between text-sm">
                            <span className="text-blue-700">Completed:</span>
                            <span className="text-blue-900 font-medium">
                              {new Date(ride.completedAt).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Special Instructions */}
                  {ride.specialInstructions && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                      <p className="text-xs font-semibold text-yellow-800 mb-1">
                        SPECIAL INSTRUCTIONS
                      </p>
                      <p className="text-sm text-yellow-900">{ride.specialInstructions}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {ride.status !== 'completed' && ride.status !== 'cancelled' && (
                    <div className="space-y-2">
                      <button
                        onClick={() => handleStatusUpdate(ride.id, getNextStatus(ride.status))}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
                      >
                        {getStatusLabel(ride.status)}
                      </button>

                      {ride.status === 'scheduled' && (
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                'Are you sure you want to cancel this ride? This action cannot be undone.'
                              )
                            ) {
                              handleStatusUpdate(ride.id, 'cancelled');
                            }
                          }}
                          className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium transition"
                        >
                          Cancel Ride
                        </button>
                      )}
                    </div>
                  )}

                  {ride.status === 'completed' && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                      <p className="text-green-800 font-semibold">Ride Completed</p>
                      {ride.mileage && (
                        <p className="text-sm text-green-700 mt-1">
                          Mileage: {ride.mileage} miles
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverView;
