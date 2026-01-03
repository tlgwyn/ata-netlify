import React, { createContext, useContext, useState, useEffect } from 'react';
import { Driver, Client, Ride, RecurringSchedule } from '../types';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface DataContextType {
  drivers: Driver[];
  clients: Client[];
  rides: Ride[];
  recurringSchedules: RecurringSchedule[];
  addDriver: (driver: Omit<Driver, 'id' | 'totalRides'>) => Promise<void>;
  updateDriver: (id: string, driver: Partial<Driver>) => Promise<void>;
  deleteDriver: (id: string) => Promise<void>;
  addClient: (client: Omit<Client, 'id'>) => Promise<void>;
  updateClient: (id: string, client: Partial<Client>) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  addRide: (ride: Omit<Ride, 'id'>) => Promise<void>;
  updateRide: (id: string, ride: Partial<Ride>) => Promise<void>;
  deleteRide: (id: string) => Promise<void>;
  addRecurringSchedule: (schedule: Omit<RecurringSchedule, 'id'>) => Promise<void>;
  updateRecurringSchedule: (id: string, schedule: Partial<RecurringSchedule>) => Promise<void>;
  deleteRecurringSchedule: (id: string) => Promise<void>;
  loading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [rides, setRides] = useState<Ride[]>([]);
  const [recurringSchedules, setRecurringSchedules] = useState<RecurringSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadInitialData();
      setupRealtimeSubscriptions();
    }
  }, [user]);

  const loadInitialData = async () => {
    try {
      await Promise.all([
        loadDrivers(),
        loadClients(),
        loadRides(),
        loadRecurringSchedules(),
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDrivers = async () => {
    const { data, error } = await supabase
      .from('drivers')
      .select('*')
      .eq('status', 'active')
      .order('name');

    if (error) {
      console.error('Error loading drivers:', error);
      return;
    }

    if (data) {
      setDrivers(data.map(d => ({
        id: d.id,
        name: d.name,
        email: d.email || '',
        phone: d.phone,
        status: 'available' as const,
        workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        totalRides: 0,
      })));
    }
  };

  const loadClients = async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('status', 'active')
      .order('name');

    if (error) {
      console.error('Error loading clients:', error);
      return;
    }

    if (data) {
      setClients(data.map(c => ({
        id: c.id,
        name: c.name,
        email: c.email || '',
        phone: c.phone,
        defaultPickup: c.address,
        defaultDropoff: '',
        billingRate: 35,
      })));
    }
  };

  const loadRides = async () => {
    const { data, error } = await supabase
      .from('rides')
      .select(`
        *,
        client:clients(name),
        driver:drivers(name)
      `)
      .order('date', { ascending: false })
      .order('pickup_time', { ascending: true });

    if (error) {
      console.error('Error loading rides:', error);
      return;
    }

    if (data) {
      setRides(data.map(r => ({
        id: r.id,
        clientId: r.client_id,
        clientName: r.client?.name || '',
        passengerName: r.client?.name || '',
        pickupAddress: r.pickup_address,
        dropoffAddress: r.dropoff_address,
        pickupTime: new Date(r.pickup_time).toTimeString().slice(0, 5),
        date: r.date,
        driverId: r.driver_id || undefined,
        driverName: r.driver?.name || undefined,
        status: mapDatabaseStatus(r.status),
        notes: r.notes || undefined,
      })));
    }
  };

  const loadRecurringSchedules = async () => {
    const { data, error } = await supabase
      .from('recurring_schedules')
      .select(`
        *,
        client:clients(name)
      `)
      .eq('status', 'active')
      .order('pickup_time');

    if (error) {
      console.error('Error loading recurring schedules:', error);
      return;
    }

    if (data) {
      setRecurringSchedules(data.map(s => ({
        id: s.id,
        clientId: s.client_id,
        clientName: s.client?.name || '',
        passengerName: s.client?.name || '',
        pickupAddress: s.pickup_address,
        dropoffAddress: s.dropoff_address,
        pickupTime: s.pickup_time,
        daysOfWeek: s.days_of_week as number[],
        startDate: s.start_date,
        endDate: s.end_date || undefined,
        active: s.status === 'active',
      })));
    }
  };

  const setupRealtimeSubscriptions = () => {
    const driversSubscription = supabase
      .channel('drivers_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'drivers' }, () => {
        loadDrivers();
      })
      .subscribe();

    const clientsSubscription = supabase
      .channel('clients_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, () => {
        loadClients();
      })
      .subscribe();

    const ridesSubscription = supabase
      .channel('rides_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides' }, () => {
        loadRides();
      })
      .subscribe();

    const recurringSubscription = supabase
      .channel('recurring_schedules_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'recurring_schedules' }, () => {
        loadRecurringSchedules();
      })
      .subscribe();

    return () => {
      driversSubscription.unsubscribe();
      clientsSubscription.unsubscribe();
      ridesSubscription.unsubscribe();
      recurringSubscription.unsubscribe();
    };
  };

  const mapDatabaseStatus = (status: string) => {
    const statusMap: Record<string, Ride['status']> = {
      'scheduled': 'scheduled',
      'in-progress': 'en-route',
      'completed': 'completed',
      'cancelled': 'cancelled',
    };
    return statusMap[status] || 'scheduled';
  };

  const mapAppStatus = (status: Ride['status']) => {
    const statusMap: Record<Ride['status'], string> = {
      'scheduled': 'scheduled',
      'en-route': 'in-progress',
      'picked-up': 'in-progress',
      'completed': 'completed',
      'cancelled': 'cancelled',
    };
    return statusMap[status];
  };

  const addDriver = async (driver: Omit<Driver, 'id' | 'totalRides'>) => {
    const { error } = await supabase
      .from('drivers')
      .insert({
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        vehicle_type: 'Sedan',
        status: 'active',
      });

    if (error) {
      console.error('Error adding driver:', error);
      throw error;
    }
  };

  const updateDriver = async (id: string, updatedDriver: Partial<Driver>) => {
    const updateData: any = {};
    if (updatedDriver.name) updateData.name = updatedDriver.name;
    if (updatedDriver.email) updateData.email = updatedDriver.email;
    if (updatedDriver.phone) updateData.phone = updatedDriver.phone;

    const { error } = await supabase
      .from('drivers')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Error updating driver:', error);
      throw error;
    }
  };

  const deleteDriver = async (id: string) => {
    const { error } = await supabase
      .from('drivers')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting driver:', error);
      throw error;
    }
  };

  const addClient = async (client: Omit<Client, 'id'>) => {
    const { error } = await supabase
      .from('clients')
      .insert({
        name: client.name,
        email: client.email,
        phone: client.phone,
        address: client.defaultPickup || '',
        status: 'active',
      });

    if (error) {
      console.error('Error adding client:', error);
      throw error;
    }
  };

  const updateClient = async (id: string, updatedClient: Partial<Client>) => {
    const updateData: any = {};
    if (updatedClient.name) updateData.name = updatedClient.name;
    if (updatedClient.email) updateData.email = updatedClient.email;
    if (updatedClient.phone) updateData.phone = updatedClient.phone;
    if (updatedClient.defaultPickup) updateData.address = updatedClient.defaultPickup;

    const { error } = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Error updating client:', error);
      throw error;
    }
  };

  const deleteClient = async (id: string) => {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting client:', error);
      throw error;
    }
  };

  const addRide = async (ride: Omit<Ride, 'id'>) => {
    const pickupDateTime = `${ride.date}T${ride.pickupTime}:00`;

    const { error } = await supabase
      .from('rides')
      .insert({
        client_id: ride.clientId,
        driver_id: ride.driverId || null,
        pickup_address: ride.pickupAddress,
        dropoff_address: ride.dropoffAddress,
        pickup_time: pickupDateTime,
        date: ride.date,
        status: mapAppStatus(ride.status),
        notes: ride.notes || null,
      });

    if (error) {
      console.error('Error adding ride:', error);
      throw error;
    }
  };

  const updateRide = async (id: string, updatedRide: Partial<Ride>) => {
    const updateData: any = {};
    if (updatedRide.driverId !== undefined) updateData.driver_id = updatedRide.driverId || null;
    if (updatedRide.pickupAddress) updateData.pickup_address = updatedRide.pickupAddress;
    if (updatedRide.dropoffAddress) updateData.dropoff_address = updatedRide.dropoffAddress;
    if (updatedRide.date) updateData.date = updatedRide.date;
    if (updatedRide.pickupTime && updatedRide.date) {
      updateData.pickup_time = `${updatedRide.date}T${updatedRide.pickupTime}:00`;
    }
    if (updatedRide.status) updateData.status = mapAppStatus(updatedRide.status);
    if (updatedRide.notes !== undefined) updateData.notes = updatedRide.notes || null;

    const { error } = await supabase
      .from('rides')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Error updating ride:', error);
      throw error;
    }
  };

  const deleteRide = async (id: string) => {
    const { error } = await supabase
      .from('rides')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting ride:', error);
      throw error;
    }
  };

  const addRecurringSchedule = async (schedule: Omit<RecurringSchedule, 'id'>) => {
    const { error } = await supabase
      .from('recurring_schedules')
      .insert({
        client_id: schedule.clientId,
        pickup_address: schedule.pickupAddress,
        dropoff_address: schedule.dropoffAddress,
        pickup_time: schedule.pickupTime,
        days_of_week: schedule.daysOfWeek,
        start_date: schedule.startDate,
        end_date: schedule.endDate || null,
        status: schedule.active ? 'active' : 'inactive',
      });

    if (error) {
      console.error('Error adding recurring schedule:', error);
      throw error;
    }
  };

  const updateRecurringSchedule = async (id: string, updatedSchedule: Partial<RecurringSchedule>) => {
    const updateData: any = {};
    if (updatedSchedule.pickupAddress) updateData.pickup_address = updatedSchedule.pickupAddress;
    if (updatedSchedule.dropoffAddress) updateData.dropoff_address = updatedSchedule.dropoffAddress;
    if (updatedSchedule.pickupTime) updateData.pickup_time = updatedSchedule.pickupTime;
    if (updatedSchedule.daysOfWeek) updateData.days_of_week = updatedSchedule.daysOfWeek;
    if (updatedSchedule.startDate) updateData.start_date = updatedSchedule.startDate;
    if (updatedSchedule.endDate !== undefined) updateData.end_date = updatedSchedule.endDate || null;
    if (updatedSchedule.active !== undefined) updateData.status = updatedSchedule.active ? 'active' : 'inactive';

    const { error } = await supabase
      .from('recurring_schedules')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Error updating recurring schedule:', error);
      throw error;
    }
  };

  const deleteRecurringSchedule = async (id: string) => {
    const { error } = await supabase
      .from('recurring_schedules')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting recurring schedule:', error);
      throw error;
    }
  };

  return (
    <DataContext.Provider
      value={{
        drivers,
        clients,
        rides,
        recurringSchedules,
        addDriver,
        updateDriver,
        deleteDriver,
        addClient,
        updateClient,
        deleteClient,
        addRide,
        updateRide,
        deleteRide,
        addRecurringSchedule,
        updateRecurringSchedule,
        deleteRecurringSchedule,
        loading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};
