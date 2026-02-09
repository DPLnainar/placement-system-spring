const fetch = require('node-fetch');

async function testLogin(email, password) {
    console.log(`Testing login for: ${email}`);
    try {
        const response = await fetch('http://localhost:4090/api/v1/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        console.log(`Status: ${response.status}`);
        const data = await response.json();
        console.log('Response Body:', JSON.stringify(data, null, 2));

        if (response.ok && data.success) {
            const token = data.data?.accessToken;
            console.log(`Login Success! Found Token: ${!!token}`);

            // Test a protected endpoint if login succeeded
            if (token) {
                console.log('\nTesting protected endpoint /api/v1/super-admin/stats...');
                const statsResponse = await fetch('http://localhost:4090/api/v1/super-admin/stats', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log(`Stats Status: ${statsResponse.status}`);
                const statsData = await statsResponse.json();
                console.log('Stats Response:', JSON.stringify(statsData, null, 2));
            }
        }
    } catch (error) {
        console.error('Error during test:', error);
    }
}

testLogin('superadmin@placement-os.com', 'InitialSecurePass123!');
