package com.placementos.domain.entity;

/**
 * Application status enumeration
 * Represents the lifecycle stages of a job application
 */
public enum ApplicationStatus {
    APPLIED,                 // Initial application submission
    REJECTED,               // Application was rejected
    SHORTLISTED,            // Student shortlisted for next round
    INTERVIEW_SCHEDULED,    // Interview scheduled
    OFFERED,                // Job offer extended
    ACCEPTED,               // Offer accepted by student
    DECLINED               // Offer declined by student
}
