import supabase from './src/config/supabase';

async function checkSchema() {
  console.log('Checking users table schema...');
  const { data, error } = await supabase.from('users').select('*').limit(1);
  if (error) {
    console.error('Error fetching users:', error);
    if (error.message.includes('column "email" does not exist')) {
      console.error('CRITICAL: The "email" column is missing. Please run the migration in Supabase SQL Editor.');
    }
  } else {
    console.log('Users table accessible. Sample data:', data);
  }
}

checkSchema();
