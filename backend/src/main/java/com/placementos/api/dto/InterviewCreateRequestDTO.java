package com.placementos.api.dto;

import com.placementos.domain.entity.enums.InterviewRoundType;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class InterviewCreateRequestDTO {
    @NotNull(message = "Application ID is required")
    private UUID applicationId;

    @NotNull(message = "Round type is required")
    private InterviewRoundType roundType;

    @NotNull(message = "Scheduled time is required")
    @Future(message = "Scheduled time must be in the future")
    private LocalDateTime scheduledTime;

    @NotNull(message = "Duration is required")
    private Integer durationMinutes;

    private String meetingLink;
    private String location;
}
