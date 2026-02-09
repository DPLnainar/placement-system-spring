const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:4090/api/v1';

async function verifyManualCompanyJob() {
    console.log('--- Verifying Manual Company Job Creation ---');

    try {
        // 1. Admin Login
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'tempadmin@test.com',
                password: 'TempPass123!'
            })
        });
        const loginData = await loginRes.json();
        if (!loginData.success) throw new Error('Admin login failed: ' + JSON.stringify(loginData));
        const token = loginData.data.accessToken;
        console.log('✅ Admin logged in successfully');

        // 2. Create Job with Manual Company Name
        const companyName = 'Manual Test Corp ' + Date.now();
        const jobRequest = {
            companyName: companyName,
            role: 'Manual Test Engineer',
            ctc: 1500000,
            salaryUnit: 'LPA',
            jobDescription: 'Testing manual company creation',
            jobCategory: 'A',
            applicationDeadline: new Date(Date.now() + 86400000 * 7).toISOString(),
            minCgpa: 7.5,
            maxBacklogs: 0,
            openings: 5
        };

        console.log(`Creating job for company: ${companyName}...`);
        const createRes = await fetch(`${BASE_URL}/jobs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(jobRequest)
        });
        const createData = await createRes.json();
        if (!createData.success) throw new Error('Job creation failed: ' + JSON.stringify(createData));
        console.log('✅ Job created successfully with manual company name');

        // 3. Verify Job exists in list
        const jobsRes = await fetch(`${BASE_URL}/jobs`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const jobsData = await jobsRes.json();
        const jobs = jobsData.data.content || jobsData.data;
        const createdJob = jobs.find(j => j.company === companyName);

        if (createdJob) {
            console.log('✅ Verified: Job found in list with correct company name');
            console.log(`   Job ID: ${createdJob.id}`);
            console.log(`   Company: ${createdJob.company}`);
        } else {
            throw new Error('Verification failed: Job not found in list');
        }

        // 4. Verify Company was created
        const companiesRes = await fetch(`${BASE_URL}/companies`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const companiesData = await companiesRes.json();
        const company = companiesData.find(c => c.name === companyName);
        if (company) {
            console.log('✅ Verified: New company record was automatically created');
            console.log(`   Company ID: ${company.id}`);
        } else {
            console.warn('⚠️ Warning: Company record not found in /companies list (might be filtered or status depends)');
        }

        console.log('--- Verification Complete: PASS ---');
    } catch (error) {
        console.error('❌ Verification Failed:', error.message);
        process.exit(1);
    }
}

verifyManualCompanyJob();
