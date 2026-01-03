import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Ride } from '../types';

const ClientPortal: React.FC = () => {
  const { user, logout } = useAuth();
  const { rides, clients, addRide, updateRide } = useData();
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [view, setView] = useState<'upcoming' | 'past'>('upcoming');

  const clientData = clients.find((c) => c.id === user?.id);

  const [formData, setFormData] = useState({
    passengerName: '',
    passengerPhone: '',
    pickupAddress: clientData?.defaultPickup || '',
    dropoffAddress: clientData?.defaultDropoff || '',
    pickupTime: '',
    date: '',
    specialInstructions: '',
  });

  const myRides = rides
    .filter((ride) => ride.clientId === user?.id)
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.pickupTime.localeCompare(a.pickupTime);
    });

  const today = new Date().toISOString().split('T')[0];

  const upcomingRides = myRides.filter(
    (ride) => ride.date >= today && ride.status !== 'completed' && ride.status !== 'cancelled'
  );

  const pastRides = myRides.filter(
    (ride) =>
      ride.date < today || ride.status === 'completed' || ride.status === 'cancelled'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newRide: Ride = {
      id: `ride-${Date.now()}`,
      clientId: user?.id || '',
      clientName: user?.name || '',
      passengerName: formData.passengerName,
      passengerPhone: formData.passengerPhone,
      pickupAddress: formData.pickupAddress,
      dropoffAddress: formData.dropoffAddress,
      pickupTime: formData.pickupTime,
      date: formData.date,
      status: 'scheduled',
      specialInstructions: formData.specialInstructions,
    };

    addRide(newRide);
    setShowBookingForm(false);

    setFormData({
      passengerName: '',
      passengerPhone: '',
      pickupAddress: clientData?.defaultPickup || '',
      dropoffAddress: clientData?.defaultDropoff || '',
      pickupTime: '',
      date: '',
      specialInstructions: '',
    });
  };

  const handleCancelRide = (rideId: string) => {
    if (window.confirm('Are you sure you want to cancel this ride?')) {
      updateRide(rideId, {
        status: 'cancelled',
        cancellationReason: 'Cancelled by client',
        cancellationType: 'client',
      });
    }
  };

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
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-blue-700 text-white p-6 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-blue-700 font-bold text-2xl">
                {user?.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold">All the Above Transportation</h1>
                <p className="text-blue-100">Client Portal - {user?.name}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="bg-white text-purple-600 px-6 py-2 rounded-lg font-medium hover:bg-purple-50 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Upcoming Rides</p>
                <p className="text-3xl font-bold text-blue-600">{upcomingRides.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">
                🚗
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Completed Rides</p>
                <p className="text-3xl font-bold text-green-600">
                  {myRides.filter((r) => r.status === 'completed').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl">
                ✓
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Billing Rate</p>
                <p className="text-3xl font-bold text-purple-600">
                  ${clientData?.billingRate || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-2xl">
                💰
              </div>
            </div>
          </div>
        </div>

        {/* Action Section */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">Book a Ride</h2>
            <button
              onClick={() => setShowBookingForm(!showBookingForm)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium transition"
            >
              {showBookingForm ? 'Cancel' : '+ New Booking'}
            </button>
          </div>

          {showBookingForm && (
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Passenger Name *
                  </label>
                  <input
                    type="text"
                    value={formData.passengerName}
                    onChange={(e) => setFormData({ ...formData, passengerName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Passenger Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.passengerPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, passengerPhone: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Address *
                </label>
                <input
                  type="text"
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dropoff Address *
                </label>
                <input
                  type="text"
                  value={formData.dropoffAddress}
                  onChange={(e) => setFormData({ ...formData, dropoffAddress: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pickup Time *
                  </label>
                  <input
                    type="time"
                    value={formData.pickupTime}
                    onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Instructions
                </label>
                <textarea
                  value={formData.specialInstructions}
                  onChange={(e) =>
                    setFormData({ ...formData, specialInstructions: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="Any special requirements or notes..."
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition"
                >
                  Book Ride
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Rides Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex space-x-4">
              <button
                onClick={() => setView('upcoming')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  view === 'upcoming'
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Upcoming ({upcomingRides.length})
              </button>
              <button
                onClick={() => setView('past')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  view === 'past'
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Past Rides ({pastRides.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {(view === 'upcoming' ? upcomingRides : pastRides).length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🚗</div>
                <p className="text-gray-500 text-lg">
                  {view === 'upcoming' ? 'No upcoming rides' : 'No past rides'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {(view === 'upcoming' ? upcomingRides : pastRides).map((ride) => (
                  <div
                    key={ride.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="text-xl font-bold text-gray-800">
                            {ride.date} at {ride.pickupTime}
                          </span>
                          <span
                            className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusBadge(
                              ride.status
                            )}`}
                          >
                            {ride.status}
                          </span>
                        </div>
                        <p className="text-gray-600">Passenger: {ride.passengerName}</p>
                        {ride.driverName && (
                          <p className="text-sm text-gray-500">Driver: {ride.driverName}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-start">
                        <span className="mr-2 text-green-600">📍</span>
                        <div>
                          <p className="text-xs text-gray-500">PICKUP</p>
                          <p className="text-sm text-gray-800">{ride.pickupAddress}</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="mr-2 text-red-600">🎯</span>
                        <div>
                          <p className="text-xs text-gray-500">DROPOFF</p>
                          <p className="text-sm text-gray-800">{ride.dropoffAddress}</p>
                        </div>
                      </div>
                    </div>

                    {ride.specialInstructions && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                        <p className="text-xs font-semibold text-yellow-800 mb-1">
                          SPECIAL INSTRUCTIONS
                        </p>
                        <p className="text-sm text-yellow-900">{ride.specialInstructions}</p>
                      </div>
                    )}

                    {ride.status === 'scheduled' && view === 'upcoming' && (
                      <button
                        onClick={() => handleCancelRide(ride.id)}
                        className="w-full md:w-auto bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition"
                      >
                        Cancel Ride
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientPortal;
