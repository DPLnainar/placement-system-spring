package com.placementos.service;

import com.placementos.api.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;
import java.util.List;

/**
 * Service interface for student profile operations
 */
public interface IStudentProfileService {

    /**
     * Create student profile
     */
    StudentProfileDTO createStudentProfile(StudentProfileCreateRequestDTO request);

    /**
     * Get student profile by ID
     */
    StudentProfileDTO getStudentProfileById(UUID profileId);

    /**
     * Get student profile by user ID
     */
    StudentProfileDTO getStudentProfileByUserId(UUID userId);

    /**
     * Update student profile
     */
    StudentProfileDTO updateStudentProfile(UUID profileId, StudentProfileUpdateRequestDTO request);

    /**
     * List students by department with pagination
     */
    Page<StudentProfileDTO> getStudentsByDepartment(UUID departmentId, Pageable pageable);

    /**
     * List placed students by department
     */
    Page<StudentProfileDTO> getPlacedStudentsByDepartment(UUID departmentId, Pageable pageable);

    /**
     * Search students by query (name, email, roll number)
     */
    Page<StudentProfileDTO> searchStudents(String query, UUID departmentId, Pageable pageable);

    /**
     * Get students with lowest CGPA (for special drive targeting)
     */
    Page<StudentProfileDTO> getStudentsByCGPA(UUID departmentId, Double minCGPA, Double maxCGPA, Pageable pageable);

    /**
     * Mark student as placed
     */
    void markAsPlaced(UUID profileId, UUID companyId);

    /**
     * Get placement statistics for department
     */
    StudentPlacementStatsDTO getPlacementStats(UUID departmentId);

    /**
     * Upload student resume to S3
     */
    String uploadResume(UUID userId, MultipartFile file);

    /**
     * Upload student profile photo to S3
     */
    String uploadPhoto(UUID userId, MultipartFile file);

    /**
     * Bulk import students from Excel
     */
    int bulkImportStudents(UUID tenantId, MultipartFile file);

    /**
     * Check if student is eligible for a job
     */
    boolean checkJobEligibility(UUID studentId, UUID jobId);

    /**
     * Toggle student active status (Block/Unblock)
     */
    void toggleStudentStatus(UUID userId, boolean isActive);

    /**
     * Get verification queue for moderators
     */
    List<StudentProfileDTO> getVerificationQueue(int limit);

    /**
     * Get verification queue count
     */
    long getVerificationQueueCount();

    /**
     * Bulk invite students (Moderator restricted)
     */
    void bulkInviteStudents(BulkInvitationRequestDTO request);

    /**
     * Verify a student's profile (Moderator/Admin only)
     */
    void verifyStudent(UUID profileId, com.placementos.domain.entity.enums.VerificationStatus status);
}