const API_URL = 'http://localhost:4090/api/v1';

// Test Data
const ADMIN_EMAIL = 'tempadmin@test.com';
const ADMIN_PASSWORD = 'TempPass123!';

const STUDENT_EMAIL = 'student@testcollege.edu';
const STUDENT_PASSWORD = 'Test123456!';

async function verifyFreeze() {
    try {
        console.log('--- STARTING FREEZE VERIFICATION (`fetch`) ---');

        // 1. Login as Student to get ID
        console.log('1. Logging in as Student to get ID...');
        const studentInitRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: STUDENT_EMAIL, password: STUDENT_PASSWORD })
        });

        if (!studentInitRes.ok) {
            const text = await studentInitRes.text();
            throw new Error(`Initial Student login failed: ${studentInitRes.status} body: ${text}`);
        }
        const studentData = await studentInitRes.json();
        console.log('Student Login Response:', JSON.stringify(studentData, null, 2));
        const studentId = studentData.data.user.id;
        console.log(`   Student logged in. ID: ${studentId}`);

        // 2. Login as Admin
        console.log('2. Logging in as Admin...');
        const adminLoginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
        });

        if (!adminLoginRes.ok) {
            const text = await adminLoginRes.text();
            throw new Error(`Admin login failed: ${adminLoginRes.status} body: ${text}`);
        }
        const adminData = await adminLoginRes.json();
        const adminToken = adminData.data.accessToken;
        console.log('   Admin logged in successfully.');

        // 3. Ensure Student is currently Active (Clean state)
        console.log('3. Ensuring student is initially active...');
        await fetch(`${API_URL}/users/${studentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({ isActive: true })
        });
        console.log('   Student set to ACTIVE.');

        // 4. Freeze the Student
        console.log('4. Freezing the student...');
        await fetch(`${API_URL}/users/${studentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({ isActive: false })
        });
        console.log('   Student set to FROZEN.');

        // 5. Attempt to Login as Student (Should Fail)
        console.log('5. Attempting to login as frozen student...');
        const studentLoginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: STUDENT_EMAIL, password: STUDENT_PASSWORD })
        });

        if (studentLoginRes.status === 401 || studentLoginRes.status === 403) {
            console.log('   SUCCESS: Frozen student login failed as expected with status:', studentLoginRes.status);
            const errorText = await studentLoginRes.text();
            console.log('   Error message:', errorText);
        } else {
            console.error('   FAILED: Frozen student login returned status:', studentLoginRes.status);
            const text = await studentLoginRes.text();
            console.error('   Response:', text);
            process.exit(1);
        }

        // 6. Unfreeze the Student
        console.log('6. Unfreezing the student...');
        await fetch(`${API_URL}/users/${studentId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({ isActive: true })
        });
        console.log('   Student set to ACTIVE.');

        // 7. Attempt to Login as Student (Should Succeed)
        console.log('7. Attempting to login as active student...');
        const studentReLoginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: STUDENT_EMAIL, password: STUDENT_PASSWORD })
        });

        if (studentReLoginRes.ok) {
            console.log('   SUCCESS: Active student logged in successfully.');
        } else {
            console.error('   FAILED: Active student could not login. Status:', studentReLoginRes.status);
            const text = await studentReLoginRes.text();
            console.error('   Response:', text);
            process.exit(1);
        }

        console.log('--- VERIFICATION SUCCESSFUL ---');

    } catch (error) {
        console.error('VERIFICATION FAILED:', error.message);
        process.exit(1);
    }
}

verifyFreeze();
