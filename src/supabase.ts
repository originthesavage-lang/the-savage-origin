import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vpiabnnfmajqxdommxvd.supabase.co';
const supabasePublishableKey = 'sb_publishable_fpBj2gWHFXHSWkkOR767tA_IeRx2dxP';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
