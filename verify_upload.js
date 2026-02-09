const fs = require('fs');
const http = require('http');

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
                'Content-Length': data.length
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

async function uploadFile(token) {
    return new Promise((resolve, reject) => {
        const filePath = 'C:/Users/ganes/OneDrive/Desktop/Placement spring/test_students.csv';
        const fileContent = fs.readFileSync(filePath);
        const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';

        const bodyHeader = `--${boundary}\r\n` +
            `Content-Disposition: form-data; name="file"; filename="test_students.csv"\r\n` +
            `Content-Type: text/csv\r\n\r\n`;

        const bodyFooter = `\r\n--${boundary}--\r\n`;

        const totalLength = Buffer.byteLength(bodyHeader) + fileContent.length + Buffer.byteLength(bodyFooter);

        const options = {
            hostname: 'localhost',
            port: 4090,
            path: '/api/v1/students/import',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': `multipart/form-data; boundary=${boundary}`,
                'Content-Length': totalLength
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log('Upload Response:', body);
                resolve(JSON.parse(body));
            });
        });

        req.on('error', reject);
        req.write(bodyHeader);
        req.write(fileContent);
        req.write(bodyFooter);
        req.end();
    });
}

async function main() {
    try {
        console.log('Attempting login...');
        const token = await login();
        console.log('Login successful. Token obtained.');

        console.log('Attempting file upload...');
        const result = await uploadFile(token);
        console.log('Upload result:', JSON.stringify(result, null, 2));
    } catch (err) {
        console.error('Error:', err.message);
    }
}

main();
