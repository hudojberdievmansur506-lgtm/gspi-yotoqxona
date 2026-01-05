import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://xhsmuxkqhoryhsgxeqin.supabase.co';
const supabaseKey = 'sb_publishable_JScCgmqGNmRWx88ddl6Q4g_d-9PN3G8';

export const supabase = createClient(supabaseUrl, supabaseKey);