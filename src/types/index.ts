export interface District {
  id: string;
  district_code: string;
  district_name: string;
  district_name_hi: string;
  state_name: string;
  latitude: number;
  longitude: number;
}

export interface DistrictPerformance {
  id: string;
  district_id: string;
  month: number;
  year: number;
  total_job_cards: number;
  active_job_cards: number;
  total_workers: number;
  active_workers: number;
  persondays_generated: number;
  average_wage_per_day: number;
  total_expenditure: number;
  works_completed: number;
  works_ongoing: number;
  households_employed: number;
  last_updated: string;
  districts?: District;
}

export interface DetectedLocation {
  code: string;
  name: string;
  nameHi: string;
  distance: number;
}
