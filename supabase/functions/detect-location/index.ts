import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface LocationRequest {
  latitude: number;
  longitude: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { latitude, longitude }: LocationRequest = await req.json();

    if (!latitude || !longitude) {
      return new Response(
        JSON.stringify({ success: false, message: 'Latitude and longitude are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get all districts
    const { data: districts, error } = await supabase
      .from('districts')
      .select('*');

    if (error) throw error;

    // Find nearest district using Haversine formula
    let nearestDistrict = null;
    let minDistance = Infinity;

    for (const district of districts) {
      if (district.latitude && district.longitude) {
        const distance = calculateDistance(
          latitude,
          longitude,
          district.latitude,
          district.longitude
        );

        if (distance < minDistance) {
          minDistance = distance;
          nearestDistrict = district;
        }
      }
    }

    if (!nearestDistrict) {
      return new Response(
        JSON.stringify({ success: false, message: 'No district found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log user location for analytics
    const clientIP = req.headers.get('x-forwarded-for') || 'unknown';
    const hashedIP = await hashString(clientIP);

    await supabase.from('user_locations').upsert(
      {
        district_id: nearestDistrict.id,
        ip_address: hashedIP,
        latitude,
        longitude,
        access_count: 1,
        last_access: new Date().toISOString(),
      },
      {
        onConflict: 'ip_address',
        ignoreDuplicates: false,
      }
    );

    return new Response(
      JSON.stringify({
        success: true,
        district: {
          code: nearestDistrict.district_code,
          name: nearestDistrict.district_name,
          nameHi: nearestDistrict.district_name_hi,
          distance: Math.round(minDistance * 10) / 10,
        },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
