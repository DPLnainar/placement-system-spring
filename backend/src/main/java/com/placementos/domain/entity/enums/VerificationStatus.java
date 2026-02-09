package com.placementos.domain.entity.enums;

/**
 * Verification status enumeration for student profile verification workflow
 */
public enum VerificationStatus {
    /**
     * Student profile is pending verification
     */
    PENDING,
    
    /**
     * Student profile has been verified
     */
    VERIFIED,
    
    /**
     * Student profile verification was rejected
     */
    REJECTED
}
