import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { RecurringSchedule } from '../types';

const AdminRecurring: React.FC = () => {
  const { recurringSchedules, clients, addRecurringSchedule, updateRecurringSchedule, deleteRecurringSchedule } = useData();
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<RecurringSchedule | null>(null);

  const [formData, setFormData] = useState({
    clientId: '',
    passengerName: '',
    pickupAddress: '',
    dropoffAddress: '',
    pickupTime: '',
    returnTime: '',
    daysOfWeek: [] as number[],
    startDate: '',
    endDate: '',
    active: true,
  });

  const weekDays = [
    { value: 0, label: 'Sunday' },
    { value: 1, label: 'Monday' },
    { value: 2, label: 'Tuesday' },
    { value: 3, label: 'Wednesday' },
    { value: 4, label: 'Thursday' },
    { value: 5, label: 'Friday' },
    { value: 6, label: 'Saturday' },
  ];

  const handleOpenModal = (schedule?: RecurringSchedule) => {
    if (schedule) {
      setEditingSchedule(schedule);
      setFormData({
        clientId: schedule.clientId,
        passengerName: schedule.passengerName,
        pickupAddress: schedule.pickupAddress,
        dropoffAddress: schedule.dropoffAddress,
        pickupTime: schedule.pickupTime,
        returnTime: schedule.returnTime || '',
        daysOfWeek: schedule.daysOfWeek,
        startDate: schedule.startDate,
        endDate: schedule.endDate || '',
        active: schedule.active,
      });
    } else {
      setEditingSchedule(null);
      setFormData({
        clientId: '',
        passengerName: '',
        pickupAddress: '',
        dropoffAddress: '',
        pickupTime: '',
        returnTime: '',
        daysOfWeek: [],
        startDate: '',
        endDate: '',
        active: true,
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingSchedule(null);
  };

  const handleDayToggle = (dayValue: number) => {
    if (formData.daysOfWeek.includes(dayValue)) {
      setFormData({
        ...formData,
        daysOfWeek: formData.daysOfWeek.filter((d) => d !== dayValue),
      });
    } else {
      setFormData({
        ...formData,
        daysOfWeek: [...formData.daysOfWeek, dayValue].sort((a, b) => a - b),
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedClient = clients.find((c) => c.id === formData.clientId);

    const scheduleData: Partial<RecurringSchedule> = {
      clientId: formData.clientId,
      clientName: selectedClient?.name || '',
      passengerName: formData.passengerName,
      pickupAddress: formData.pickupAddress,
      dropoffAddress: formData.dropoffAddress,
      pickupTime: formData.pickupTime,
      returnTime: formData.returnTime || undefined,
      daysOfWeek: formData.daysOfWeek,
      startDate: formData.startDate,
      endDate: formData.endDate || undefined,
      active: formData.active,
    };

    if (editingSchedule) {
      updateRecurringSchedule(editingSchedule.id, scheduleData);
    } else {
      const newSchedule: RecurringSchedule = {
        id: `recurring-${Date.now()}`,
        ...scheduleData,
      } as RecurringSchedule;
      addRecurringSchedule(newSchedule);
    }

    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this recurring schedule?')) {
      deleteRecurringSchedule(id);
    }
  };

  const getDaysDisplay = (days: number[]) => {
    return days
      .sort((a, b) => a - b)
      .map((d) => weekDays.find((wd) => wd.value === d)?.label.substring(0, 3))
      .join(', ');
  };

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Recurring Schedules</h1>
          <p className="text-gray-600">Manage repeating transportation schedules</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
        >
          + New Schedule
        </button>
      </div>

      {/* Schedules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {recurringSchedules.map((schedule) => (
          <div key={schedule.id} className="bg-white rounded-lg shadow hover:shadow-lg transition">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{schedule.clientName}</h3>
                  <p className="text-gray-600">{schedule.passengerName}</p>
                </div>
                <span
                  className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    schedule.active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {schedule.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-start text-sm">
                  <span className="mr-2 text-gray-500">📍</span>
                  <div className="flex-1">
                    <div className="text-gray-900 font-medium">Pickup:</div>
                    <div className="text-gray-600">{schedule.pickupAddress}</div>
                  </div>
                </div>

                <div className="flex items-start text-sm">
                  <span className="mr-2 text-gray-500">🎯</span>
                  <div className="flex-1">
                    <div className="text-gray-900 font-medium">Dropoff:</div>
                    <div className="text-gray-600">{schedule.dropoffAddress}</div>
                  </div>
                </div>

                <div className="flex items-center text-sm">
                  <span className="mr-2 text-gray-500">🕐</span>
                  <div className="text-gray-900">
                    Pickup: {schedule.pickupTime}
                    {schedule.returnTime && ` | Return: ${schedule.returnTime}`}
                  </div>
                </div>

                <div className="flex items-center text-sm">
                  <span className="mr-2 text-gray-500">📅</span>
                  <div className="text-gray-900">{getDaysDisplay(schedule.daysOfWeek)}</div>
                </div>

                <div className="flex items-center text-sm">
                  <span className="mr-2 text-gray-500">📆</span>
                  <div className="text-gray-900">
                    {schedule.startDate}
                    {schedule.endDate && ` to ${schedule.endDate}`}
                  </div>
                </div>
              </div>

              <div className="flex space-x-2 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleOpenModal(schedule)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Edit
                </button>
                <button
                  onClick={() =>
                    updateRecurringSchedule(schedule.id, { active: !schedule.active })
                  }
                  className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-medium transition"
                >
                  {schedule.active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => handleDelete(schedule.id)}
                  className="px-4 py-2 border border-red-300 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {recurringSchedules.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg mb-4">No recurring schedules created yet</p>
          <button
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            Create Your First Schedule
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingSchedule ? 'Edit Recurring Schedule' : 'New Recurring Schedule'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Client *</label>
                <select
                  value={formData.clientId}
                  onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Passenger Name *
                </label>
                <input
                  type="text"
                  value={formData.passengerName}
                  onChange={(e) => setFormData({ ...formData, passengerName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Address *
                </label>
                <input
                  type="text"
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pickup Time *
                  </label>
                  <input
                    type="time"
                    value={formData.pickupTime}
                    onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Return Time (Optional)
                  </label>
                  <input
                    type="time"
                    value={formData.returnTime}
                    onChange={(e) => setFormData({ ...formData, returnTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Days of Week *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {weekDays.map((day) => (
                    <label
                      key={day.value}
                      className={`flex items-center px-4 py-2 border rounded-lg cursor-pointer transition ${
                        formData.daysOfWeek.includes(day.value)
                          ? 'bg-blue-50 border-blue-500'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.daysOfWeek.includes(day.value)}
                        onChange={() => handleDayToggle(day.value)}
                        className="mr-2"
                      />
                      <span className="text-sm">{day.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">Active</span>
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                >
                  {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRecurring;
