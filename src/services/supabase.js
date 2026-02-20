import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create client only if credentials exist, otherwise create a dummy client
let supabase;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
  console.warn("⚠️ Supabase Keys missing in .env file! Using mock client.");
  // Create a mock supabase client that won't crash the app
  supabase = {
    from: () => ({
      select: () => Promise.resolve({ data: [], error: null }),
      insert: () => Promise.resolve({ data: null, error: null }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
      delete: () => ({ eq: () => Promise.resolve({ data: null, error: null }) })
    }),
    rpc: () => Promise.resolve({ data: null, error: null }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null })
    }
  };
}

export { supabase };

let cachedPlatformId = null;

export async function getMerchantId() {
  if (cachedPlatformId) return cachedPlatformId;

  try {
    const { data, error } = await supabase.rpc('get_platform_id');

    if (error) throw error;
    
    if (data) {
        cachedPlatformId = data;
        return data;
    }
    return null;
  } catch (err) {
    console.error("Failed to fetch Platform ID:", err);
    return null;
  }
}

export async function getOrCreateUser(phone, nickname = '', avatar = '', email = null) {
  try {
    const { data, error } = await supabase.rpc('upsert_user_by_phone', {
      p_phone: phone,
      p_nickname: nickname || 'New User',
      p_avatar_url: avatar,
      p_email: email
    });

    if (error) throw error;
    return data; 
  } catch (err) {
    console.error("User Sync Error:", err);
    return null;
  }
}
