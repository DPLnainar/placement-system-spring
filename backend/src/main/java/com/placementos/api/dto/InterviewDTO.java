package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for Interview entity
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewDTO {
    private UUID id;
    private UUID applicationId;
    private UUID companyId;
    private String companyName;
    private String studentName;
    private String studentEmail;
    private Integer round;
    private String type; // TECHNICAL, HR, GROUP_DISCUSSION, etc.
    private LocalDateTime scheduledTime;
    private String interviewerName;
    private String interviewerEmail;
    private String meetingLink;
    private String status; // SCHEDULED, COMPLETED, CANCELLED
    private String result; // PASS, FAIL, PENDING
    private String feedback;
    private LocalDateTime createdAt;
}
