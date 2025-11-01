import { supabase } from '../lib/supabase';
import { District, DistrictPerformance, DetectedLocation } from '../types';

const EDGE_FUNCTION_URL = import.meta.env.VITE_SUPABASE_URL;

export const districtService = {
  async getAllDistricts(): Promise<District[]> {
    const { data, error } = await supabase
      .from('districts')
      .select('*')
      .order('district_name');

    if (error) throw error;
    return data || [];
  },

  async getDistrictByCode(code: string): Promise<District | null> {
    const { data, error } = await supabase
      .from('districts')
      .select('*')
      .eq('district_code', code)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async getDistrictPerformance(
    districtCode: string,
    limit = 12
  ): Promise<DistrictPerformance[]> {
    const district = await this.getDistrictByCode(districtCode);
    if (!district) return [];

    const { data, error } = await supabase
      .from('district_performance')
      .select('*, districts(*)')
      .eq('district_id', district.id)
      .order('year', { ascending: false })
      .order('month', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  async detectLocationDistrict(
    latitude: number,
    longitude: number
  ): Promise<DetectedLocation | null> {
    try {
      const response = await fetch(`${EDGE_FUNCTION_URL}/functions/v1/detect-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ latitude, longitude }),
      });

      const result = await response.json();
      if (result.success) {
        return result.district;
      }
      return null;
    } catch (error) {
      console.error('Location detection failed:', error);
      return null;
    }
  },

  async syncData(): Promise<void> {
    try {
      const response = await fetch(
        `${EDGE_FUNCTION_URL}/functions/v1/mgnrega-data-sync?action=sync`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
        }
      );

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error('Data sync failed:', error);
      throw error;
    }
  },
};
