import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface DistrictData {
  district_code: string;
  district_name: string;
  month: number;
  year: number;
  total_job_cards?: number;
  active_job_cards?: number;
  total_workers?: number;
  active_workers?: number;
  persondays_generated?: number;
  average_wage_per_day?: number;
  total_expenditure?: number;
  works_completed?: number;
  works_ongoing?: number;
  households_employed?: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const action = url.searchParams.get('action') || 'sync';

    if (action === 'sync') {
      // Sync data from data.gov.in or generate sample data
      const result = await syncMGNREGAData(supabase);
      
      return new Response(
        JSON.stringify({ success: true, message: 'Data synced successfully', data: result }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'get') {
      const districtCode = url.searchParams.get('district');
      const month = url.searchParams.get('month');
      const year = url.searchParams.get('year');

      let query = supabase
        .from('district_performance')
        .select(`
          *,
          districts:district_id (
            district_code,
            district_name,
            district_name_hi
          )
        `);

      if (districtCode) {
        const { data: district } = await supabase
          .from('districts')
          .select('id')
          .eq('district_code', districtCode)
          .single();
        
        if (district) {
          query = query.eq('district_id', district.id);
        }
      }

      if (month) query = query.eq('month', parseInt(month));
      if (year) query = query.eq('year', parseInt(year));

      const { data, error } = await query.order('year', { ascending: false }).order('month', { ascending: false });

      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true, data }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, message: 'Invalid action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function syncMGNREGAData(supabase: any) {
  // In production, this would call data.gov.in API
  // For now, generating realistic sample data for demonstration
  
  const { data: districts } = await supabase
    .from('districts')
    .select('id, district_code, district_name');

  if (!districts || districts.length === 0) {
    throw new Error('No districts found in database');
  }

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const insertData: any[] = [];

  // Generate data for last 6 months for each district
  for (const district of districts.slice(0, 20)) { // Limit to first 20 districts for demo
    for (let i = 0; i < 6; i++) {
      let month = currentMonth - i;
      let year = currentYear;
      
      if (month <= 0) {
        month += 12;
        year -= 1;
      }

      // Generate realistic data based on district size
      const basePopulation = 50000 + Math.random() * 150000;
      const jobCards = Math.floor(basePopulation * 0.3);
      const activeRate = 0.6 + Math.random() * 0.2;
      const workers = Math.floor(jobCards * 1.5);
      
      insertData.push({
        district_id: district.id,
        month,
        year,
        total_job_cards: jobCards,
        active_job_cards: Math.floor(jobCards * activeRate),
        total_workers: workers,
        active_workers: Math.floor(workers * activeRate),
        persondays_generated: Math.floor(workers * activeRate * (20 + Math.random() * 30)),
        average_wage_per_day: 220 + Math.random() * 80,
        total_expenditure: (500 + Math.random() * 1500),
        works_completed: Math.floor(100 + Math.random() * 200),
        works_ongoing: Math.floor(50 + Math.random() * 100),
        households_employed: Math.floor(jobCards * 0.7)
      });
    }
  }

  // Upsert data
  const { error } = await supabase
    .from('district_performance')
    .upsert(insertData, { onConflict: 'district_id,month,year' });

  if (error) throw error;

  return { recordsInserted: insertData.length };
}
