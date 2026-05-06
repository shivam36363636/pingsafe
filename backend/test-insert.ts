import supabase from './src/config/supabase';

async function testInsert() {
  console.log('Testing user insert...');
  const testEmail = `test-${Date.now()}@example.com`;
  const { data, error } = await supabase
    .from('users')
    .insert({ 
      email: testEmail, 
      name: 'Test User'
    })
    .select();
  
  if (error) {
    console.error('INSERT FAILED!');
    console.error(JSON.stringify(error, null, 2));
  } else {
    console.log('INSERT SUCCESSFUL!', data);
    // Cleanup
    await supabase.from('users').delete().eq('email', testEmail);
  }
}

testInsert();
