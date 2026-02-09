package com.placementos.api.dto;

import com.placementos.domain.entity.enums.InterviewRoundType;
import com.placementos.domain.entity.enums.InterviewStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class InterviewScheduleDTO {
    private UUID id;
    private UUID applicationId;
    private UUID jobId;
    private String jobTitle;
    private String companyName;
    private UUID studentId;
    private String studentName;
    private UUID organizerId;
    private String organizerName;
    private InterviewRoundType roundType;
    private LocalDateTime scheduledTime;
    private Integer durationMinutes;
    private String meetingLink;
    private String location;
    private InterviewStatus status;
    private String feedback;
    private LocalDateTime createdAt;
}
