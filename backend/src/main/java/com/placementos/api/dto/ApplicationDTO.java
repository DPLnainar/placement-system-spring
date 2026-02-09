package com.placementos.api.dto;

import com.placementos.domain.entity.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationDTO {
    private UUID id;
    private UUID jobId;
    private String jobRole;
    private String companyName;
    private UUID studentId;
    private String studentName;
    private String studentEmail;
    private String rollNumber;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;
    private String remarks;
}
