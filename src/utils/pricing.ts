import { supabase } from '../lib/supabase';

interface PricingRule {
  id: string;
  rule_name: string;
  rule_type: string;
  amount: number;
  is_active: boolean;
}

interface PriceCalculationParams {
  distanceMiles?: number;
  durationMinutes?: number;
  isWheelchair?: boolean;
  isAfterHours?: boolean;
  waitTimeMinutes?: number;
}

export async function calculateRidePrice(params: PriceCalculationParams): Promise<number> {
  try {
    const { data: rules, error } = await supabase
      .from('pricing_rules')
      .select('*')
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching pricing rules:', error);
      return 0;
    }

    if (!rules || rules.length === 0) {
      return 0;
    }

    let totalPrice = 0;

    for (const rule of rules) {
      switch (rule.rule_type) {
        case 'base':
          totalPrice += rule.amount;
          break;

        case 'per_mile':
          if (params.distanceMiles) {
            totalPrice += rule.amount * params.distanceMiles;
          }
          break;

        case 'per_minute':
          if (params.durationMinutes) {
            totalPrice += rule.amount * params.durationMinutes;
          }
          break;

        case 'wait_time':
          if (params.waitTimeMinutes) {
            totalPrice += rule.amount * Math.ceil(params.waitTimeMinutes / 15);
          }
          break;

        case 'wheelchair':
          if (params.isWheelchair) {
            totalPrice += rule.amount;
          }
          break;

        case 'after_hours':
          if (params.isAfterHours) {
            totalPrice += rule.amount;
          }
          break;
      }
    }

    return Math.round(totalPrice * 100) / 100;
  } catch (error) {
    console.error('Error calculating ride price:', error);
    return 0;
  }
}

export function isAfterHours(pickupTime: string): boolean {
  const hour = parseInt(pickupTime.split(':')[0]);
  return hour < 6 || hour >= 18;
}

export async function estimatePrice(
  distanceMiles: number = 10,
  durationMinutes: number = 20,
  isWheelchair: boolean = false,
  pickupTime: string = '09:00'
): Promise<number> {
  return calculateRidePrice({
    distanceMiles,
    durationMinutes,
    isWheelchair,
    isAfterHours: isAfterHours(pickupTime)
  });
}
