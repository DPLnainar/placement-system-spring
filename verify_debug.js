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
                const response = JSON.parse(body);
                if (response.success) {
                    resolve(response.data.accessToken);
                } else {
                    reject(new Error(response.message || 'Login failed'));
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
                console.log('DEBUG_RESULT_START');
                console.log(body);
                console.log('DEBUG_RESULT_END');
                resolve(JSON.parse(body));
            });
        });

        req.on('error', reject);
        req.end();
    });
}

async function main() {
    try {
        const token = await login();
        await debugTenant(token);
    } catch (err) {
        console.error('Error:', err.message);
    }
}

main();
