# Eligibility & Recommendations - User Guide

This guide explains how the **Placement OS** determines student eligibility for jobs and how to use the related features.

## 1. Eligibility Criteria
The system automatically checks a student's profile against the job requirements. The following criteria are evaluated:

| Criterion | Description |
|-----------|-------------|
| **Department** | Checks if the student's department is in the job's allowed departments list. |
| **CGPA** | Checks if the student's CGPA is greater than or equal to the job's minimum CGPA. |
| **Active Backlogs** | Checks if the student's active backlogs are less than or equal to the job's maximum allowed. |
| **Academic History** | Checks 10th and 12th percentages against job requirements. |
| **History of Arrears** | (Optional) Checks total history of arrears if specified. |
| **Resume** | Checks if the student has uploaded a resume (mandatory for applying). |

## 2. For Students

### Checking Eligibility
When viewing a job, the system automatically displays your eligibility status.
- **Eligible**: You will see an "Apply" button.
- **Not Eligible**: You will see a "Not Eligible" label.

### Understanding Ineligibility
If you are not eligible, you can view the specific reasons by clicking on **"Why am I not eligible?"**. The system will list all failed criteria (e.g., "CGPA is less than 7.0").

### Recommended Jobs
On your dashboard, the **"Recommended Jobs"** section lists only the jobs you are currently eligible for. This saves you time by filtering out irrelevant opportunities.

## 3. For Administrators & Moderators

### Setting Criteria
When creating or updating a job, you can define the eligibility criteria in the **"Eligibility"** section of the form.
- **Target Departments**: Select one or more departments.
- **Cut-offs**: Enter minimum CGPA, 10th%, 12th%, and maximum backlogs.

### Eligibility Reports
The **Eligibility Reports** module provides analytics on student eligibility:
- **Eligible Student Count**: See how many students qualify for a specific job.
- **Ineligibility Distribution**: View a breakdown of why students are failing (e.g., 40% due to CGPA, 20% due to Backlogs).
- **Export Data**: Download the list of eligible/ineligible students as a CSV file for offline processing.

## 4. API Reference (Developers)
- **Check Eligibility**: `GET /api/v1/jobs/{jobId}/check-eligibility/{studentId}`
- **Detailed Reasons**: `GET /api/v1/jobs/{jobId}/eligibility-detail/{studentId}`
- **List Eligible Jobs**: `GET /api/v1/jobs/eligible/{studentId}`
