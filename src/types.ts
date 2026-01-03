export type UserRole = 'admin' | 'driver' | 'client';

export type RideStatus = 'scheduled' | 'en-route' | 'picked-up' | 'completed' | 'cancelled';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  referenceId?: string;
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'available' | 'busy' | 'off-duty';
  workDays: string[];
  totalRides: number;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  defaultPickup?: string;
  defaultDropoff?: string;
  billingRate: number;
}

export interface Ride {
  id: string;
  clientId: string;
  clientName: string;
  passengerName: string;
  passengerPhone?: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickupTime: string;
  date: string;
  driverId?: string;
  driverName?: string;
  status: RideStatus;
  mileage?: number;
  specialInstructions?: string;
  specialPayNotes?: string;
  notes?: string;
  cancellationReason?: string;
  cancellationType?: 'client' | 'operational';
  enRouteAt?: string;
  pickedUpAt?: string;
  completedAt?: string;
  workflowIncomplete?: boolean;
}

export interface RecurringSchedule {
  id: string;
  clientId: string;
  clientName: string;
  passengerName: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickupTime: string;
  returnTime?: string;
  daysOfWeek: number[];
  startDate: string;
  endDate?: string;
  active: boolean;
}
