const http = require('http');

const TENANT_ID = 'a3763f04-43e0-b4a0-b2424b2703a3';

async function login() {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            email: 'admin@testcollege.edu',
            password: 'Admin@123'
        });

        const options = {
            hostname: 'localhost',
            port: 4090,
            path: '/api/v1/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length,
                'X-Tenant-ID': TENANT_ID
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    if (response.success) {
                        resolve(response.data.accessToken);
                    } else {
                        reject(new Error(response.message || 'Login failed'));
                    }
                } catch (e) {
                    reject(new Error('Failed to parse login response: ' + body));
                }
            });
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

async function debugTenant(token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 4090,
            path: '/api/v1/users/debug/tenant',
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Tenant-ID': TENANT_ID
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log('--- DEBUG TENANT START ---');
                console.log('Status:', res.statusCode);
                console.log('Body:', body);
                console.log('--- DEBUG TENANT END ---');
                resolve();
            });
        });

        req.on('error', reject);
        req.end();
    });
}

async function updateUser(token, userId) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({
            firstName: 'Updated',
            lastName: 'Student',
            phoneNumber: '1234567890'
        });

        const options = {
            hostname: 'localhost',
            port: 4090,
            path: `/api/v1/users/${userId}`,
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Content-Length': data.length,
                'X-Tenant-ID': TENANT_ID
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log('--- UPDATE USER START ---');
                console.log('Status:', res.statusCode);
                console.log('Headers:', JSON.stringify(res.headers, null, 2));
                console.log('Body:', body);
                console.log('--- UPDATE USER END ---');
                resolve();
            });
        });

        req.on('error', (err) => {
            console.error('Update Request Error:', err.message);
            reject(err);
        });
        req.write(data);
        req.end();
    });
}

async function main() {
    const userId = 'f3407442-6e81-4757-97f4-46924cec233d';
    try {
        console.log('Logging in...');
        const token = await login();
        console.log('Login successful.');

        await debugTenant(token);
        await updateUser(token, userId);
    } catch (err) {
        console.error('FATAL Error:', err.message);
    }
}

main();
