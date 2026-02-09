package com.placementos.service;

import com.placementos.api.dto.UserDTO;
import com.placementos.domain.entity.StudentResume;
import java.util.List;
import java.util.UUID;

public interface IResumeService {

    /**
     * Generates a SSO token (JWT) for the given user to access Reactive Resume.
     * 
     * @param user The user needing access.
     * @return A signed JWT string.
     */
    String generateSSOToken(UserDTO user);

    /**
     * Syncs the student's profile data to Reactive Resume.
     * Creates a new resume or updates an existing one.
     * 
     * @param userId The User ID of the student.
     * @return The updated StudentResume entity.
     */
    StudentResume syncProfileToResume(UUID userId);

    /**
     * Retrieves all resumes for a student.
     * 
     * @param userId The User ID of the student.
     * @return List of student resumes.
     */
    List<StudentResume> getStudentResumes(UUID userId);

    /**
     * Handles webhook callback from Reactive Resume for PDF export.
     * 
     * @param payload The webhook payload (Resume ID, URL, etc.)
     */
    void handleResumeExport(java.util.Map<String, Object> payload);

    /**
     * Zips all resumes for a job's applicants and returns the resource.
     * 
     * @param jobId The Job ID.
     * @return The zip file resource.
     */
    org.springframework.core.io.Resource exportResumesForJob(UUID jobId);
}
