# Admin Eligibility Management Guide

## Table of Contents
1. [Overview](#overview)
2. [Managing Eligibility Criteria](#managing-eligibility-criteria)
3. [Reviewing Appeals](#reviewing-appeals)
4. [Viewing Analytics](#viewing-analytics)
5. [Reports and Exports](#reports-and-exports)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)

---

## Overview

The Eligibility Management system enables admins to:
- **Define criteria**: Set requirements for each job
- **Manage appeals**: Review and approve/reject student appeals
- **Monitor metrics**: Track eligibility rates and statistics
- **Generate reports**: Create analytics and exports

---

## Managing Eligibility Criteria

### Accessing Criteria Management
1. Log in with ADMIN or MODERATOR role
2. Go to **"Admin Panel"** → **"Eligibility Management"** → **"Manage Criteria"**
3. You'll see all jobs and their criteria

### Creating New Criteria

1. Click **"+ New Criteria"** button
2. Fill in the form:

#### Required Fields
- **Minimum GPA** (0.0-4.0 or 0-10 scale)
  - Example: 3.0 for GPA ≥ 3.0 requirement
  - Tip: Set 0 for "no minimum"
  
- **Maximum Backlogs** (0+)
  - Example: 2 allows students with 0, 1, or 2 backlogs
  - Tip: Set 0 for "no backlogs allowed"

- **Minimum Graduation Year**
  - Example: 2025 for current batch only
  - Tip: Calculated from today's date ± offset

#### Optional Fields
- **Allowed Branches** (comma-separated)
  - Example: "Computer Science,Information Technology,Electronics"
  - Tip: Leave blank to allow all branches
  - Case-insensitive matching

- **Minimum Percentage** (0-100)
  - Example: 65 for aggregate score ≥ 65%
  - Tip: Based on overall academic performance

- **Verified Files Required** (checkbox)
  - Enable if academic documents must be verified
  - Tip: Required for companies needing official transcripts

- **Allow Reappear** (checkbox)
  - Enable if students can reappear/retake exams
  - Tip: Affects backlog counting logic

- **Notes** (text field)
  - Internal notes about criteria
  - Example: "As per company X's request - updated 1/30/2026"
  - Not visible to students

### Editing Criteria

1. Find the job in the criteria table
2. Click **"Edit"** button
3. Modify fields as needed
4. Click **"Save"**
5. **System auto-recalculates** eligibility for all students on that job

### Deleting Criteria

1. Click **"Delete"** button on the criteria row
2. Confirm deletion
3. All students marked ineligible for that job (eligibility reset)
4. Students must appeal if they want to apply

---

## Reviewing Appeals

### Accessing Appeals
1. Go to **Admin Panel** → **Eligibility Management** → **Review Appeals**
2. See all pending appeals needing review

### Appeal Information
For each appeal, you'll see:
- **Student Name**: Who submitted the appeal
- **Job**: Which job they appealed for
- **Company**: Company name
- **Appeal Reason**: Summary (first 100 characters)
- **Submitted Date**: When appeal was submitted
- **Status**: PENDING, APPROVED, REJECTED, WITHDRAWN

### Reviewing an Appeal

1. Click **"Review"** button on the appeal
2. Modal opens showing:
   - Student details
   - Job details (position, company, salary)
   - Full appeal reason (in highlighted box)
   - Attached supporting documents (if any)
   - Decision section

### Making a Decision

#### Approve Appeal
1. Click **"Approve"** button
2. (Optional) Add comments explaining approval
3. Click **"Submit"**
4. **Result**: Student status changes to EXEMPTED, can now apply

#### Reject Appeal
1. Click **"Reject"** button
2. (Recommended) Add comments explaining rejection
3. Click **"Submit"**
4. **Result**: Student remains ineligible, cannot appeal again for this job

### Appeal Best Practices

#### When to APPROVE
- ✅ GPA calculation error confirmed
- ✅ Student has strong supporting documents
- ✅ Criteria interpretation was too strict
- ✅ Student has cleared backlog (confirmed in documents)
- ✅ Branch requirement can be waived (with justification)

#### When to REJECT
- ❌ No supporting documents provided
- ❌ Criteria was correctly applied
- ❌ Student provides explanations but no proof
- ❌ Multiple appeals for same job (previous rejection stands)
- ❌ Information clearly false or fabricated

### SLA Standards
- **Target**: Review within 24 hours of submission
- **Ideal**: Review within 48 hours maximum
- **Urgent**: Flag for priority if past 72 hours

---

## Viewing Analytics

### Statistics Overview
The admin dashboard shows key metrics:

#### Cards (Top of Page)
- **Total Students**: How many students in system
- **Total Eligible**: Count of eligible student-job pairs
- **Total Appeals**: All appeals submitted
- **Approval Rate**: Percentage of appeals approved

### Analytics Tabs

#### 1. Overview Tab
- **Statistics Cards**: Key numbers at a glance
- **Eligibility Distribution Pie Chart**:
  - Shows ratio of eligible vs. ineligible
  - Click segments for details
- **Appeal Status Bar Chart**:
  - Pending vs. Approved vs. Rejected counts
  - Quick visual of review workload

#### 2. Job Analytics Tab
- **Table of all jobs** with metrics:
  - Position, Company name
  - Total students considered
  - Eligible and ineligible counts
  - Eligibility percentage
  - Average eligibility score
  - Appeal counts and approvals
  - Active/Inactive status

- **Sorting & Filtering**:
  - Click column headers to sort
  - Use pagination for multiple pages
  - Search bar to find specific jobs

#### 3. Branch Distribution Tab
- **Bar Chart**: Students by branch vs. eligibility
- **Table Breakdown**:
  - Branch name
  - Total students in branch
  - Eligible students
  - Eligibility percentage
  - Average score

**Use Cases**:
- Identify branches with low eligibility
- Adjust criteria if entire branch excluded
- Monitor branch-wise participation

#### 4. GPA Analysis Tab
- **Line Chart**: GPA ranges vs. eligibility trends
- **Table by GPA Range**:
  - "3.5-4.0", "3.0-3.5", "2.5-3.0", "2.0-2.5", "Below 2.0"
  - Student count per range
  - Eligible/Ineligible counts
  - Average score for range
  - Average GPA in range

**Use Cases**:
- See correlation between GPA and eligibility
- Validate GPA cutoffs are fair
- Identify if high scorers are being filtered

#### 5. Trends Tab
- **Line Chart**: Daily/weekly trends over 1-365 days
- **Configurable**: Change days displayed (default 30)
- **Shows**:
  - Eligible student count over time
  - Ineligible student count over time
  - Overall eligibility rate %
  - Date or week period

**Use Cases**:
- Monitor impact of criteria changes
- Identify seasonal patterns
- Track progress toward recruitment goals

---

## Reports and Exports

### Generating Reports

#### Statistics Report
1. Click **"Export CSV"** in Overview tab
2. Set date range (default: last 30 days)
3. Click **"Export"**
4. Download: `eligibility_statistics.csv`

**Contents**:
- Overall metrics (students, eligible count, etc.)
- Appeal statistics (pending, approved, rejection rate)
- SLA compliance metrics

**Use**: Executive reporting, trend analysis

#### Job Analytics Report
1. Go to Job Analytics tab
2. Click **"Export Job Analytics CSV"**
3. Download: `job_analytics.csv`

**Contents** (one row per job):
- Job ID, Company, Position
- Student counts and eligibility %
- Average score
- Applications and hires
- Appeal counts

**Use**: Job-level performance analysis, recruiter feedback

### Accessing Reports
- Files downloaded in your browser's default download folder
- Open in Excel, Google Sheets, or other spreadsheet software

---

## Best Practices

### 1. Setting Fair Criteria

#### GPA Requirements
- **Competitive**: 3.0-3.2 (includes 80%+ of students)
- **Selective**: 3.2-3.5 (includes 50-70%)
- **Exclusive**: 3.5+ (includes <30%)
- **Flexible**: 0 (no minimum)

**Recommendation**: Unless company specifies, set 3.0 minimum

#### Backlog Limits
- **Strict**: 0 (no backlogs allowed)
- **Standard**: 2 (allows some retakes)
- **Lenient**: 5+ (very inclusive)

**Recommendation**: 2 backlogs is industry standard

#### Branch Requirements
- **Specific**: "Computer Science" only
- **Related**: "CS, IT, Electronics"
- **Open**: Leave blank for all branches

**Recommendation**: Consult with company, error on inclusive side

### 2. Managing Appeals Effectively

- ✅ Review within 24 hours when possible
- ✅ Request additional documents if evidence unclear
- ✅ Write clear comments explaining decisions
- ✅ Be consistent with similar cases
- ✅ Document any company-specific waiver requests

### 3. Monitoring Eligibility

- Review eligibility metrics **weekly** during recruitment season
- Check if eligibility rate is significantly below industry average (60-80%)
- Investigate branches with 0% eligibility
- Compare actual vs. expected eligible student counts

### 4. Criteria Updates

- **Document changes**: Note in criteria why changed
- **Notify students**: Send announcement about criteria updates
- **Recalculate**: System auto-recalculates on save
- **Test first**: Create in staging environment if possible
- **Communicate**: Inform placement coordinators of changes

---

## Troubleshooting

### Q: Why isn't a student showing as eligible?
**A**: Check:
1. Does student meet the GPA requirement? (View in Edit form)
2. Do they have too many backlogs?
3. Is their graduation year in range?
4. Is their branch in allowed list?
5. Do they have verified files if required?

**Solution**: Adjust criteria or ask student to appeal if calculation error

### Q: An appeal takes too long to appear in the review list
**A**: 
- System may have slight delay (refresh page)
- Check if it's PENDING status (not APPROVED/REJECTED)
- Try sorting by "Submitted Date" (newest first)

### Q: I approved an appeal but student says they still can't apply
**A**: 
- Wait 5-10 minutes for system cache to update
- Ask student to refresh page
- Check appeal status shows "APPROVED"
- Verify student eligibility status changed to "EXEMPTED"

### Q: Statistics don't match my manual count
**A**: 
- Statistics use date ranges (check dates)
- Statistics show unique student-job pairs
- Some students may have multiple eligible/ineligible records
- Trends are aggregated daily (slight lags)

### Q: I want to change criteria for a job with pending appeals
**A**: 
- **Safe**: Approve/reject pending appeals first
- **OK**: Update criteria (only affects future students)
- **Note**: Existing appeals continue with old criteria

### Q: Export file is empty or has no data
**A**: 
- Check date range (may have no data for selected dates)
- Verify tenant/access permissions
- Try shorter date range
- Contact support if persists

### Q: Can I bulk create criteria for multiple jobs?
**A**: 
- Currently: One job at a time through UI
- Future: CSV import feature coming soon
- Workaround: Create similar jobs using "duplicate" feature

---

## Administrative Tasks

### Monthly Checklist
- [ ] Review appeal trends and approval rates
- [ ] Validate GPA/branch criteria effectiveness
- [ ] Check for students flagged for document verification
- [ ] Generate statistics report for senior management
- [ ] Identify and resolve any system issues

### Quarterly Review
- [ ] Analyze branch-wise participation and eligibility
- [ ] Compare eligibility rates across companies
- [ ] Update criteria based on company feedback
- [ ] Review and optimize appeal review process

### Year-End Report
- [ ] Total students assessed
- [ ] Overall eligibility rate
- [ ] Appeal statistics and trends
- [ ] Top/bottom performing jobs and companies
- [ ] Feedback for next year's planning

---

## Security & Compliance

- ✅ All changes are logged with admin details and timestamp
- ✅ Appeals are treated confidentially
- ✅ Student information is encrypted
- ✅ Regular backups ensure data safety
- ✅ Access controls limit visibility based on role

---

## Contact & Support

- **Questions**: Email admin-support@placementos.com
- **Urgent Issues**: Contact platform admin
- **Training**: Schedule admin onboarding session
- **Feedback**: Submit feature requests in-app

---

**Last Updated**: January 2026  
**Version**: 1.0  
**Document Status**: ✅ Complete
