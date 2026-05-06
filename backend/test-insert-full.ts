import supabase from './src/config/supabase';

async function testInsert() {
  console.log('Testing full user insert...');
  const testEmail = `test-full-${Date.now()}@example.com`;
  const { data, error } = await supabase
    .from('users')
    .insert({ 
      email: testEmail, 
      name: 'Full Test User',
      picture: 'https://example.com/pic.jpg'
    })
    .select()
    .maybeSingle();
  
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
