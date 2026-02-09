package com.placementos.api.dto;

import com.placementos.domain.entity.enums.InterviewRoundType;
import com.placementos.domain.entity.enums.InterviewStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class InterviewUpdateRequestDTO {
    private InterviewRoundType roundType;
    private LocalDateTime scheduledTime;
    private Integer durationMinutes;
    private String meetingLink;
    private String location;
    private InterviewStatus status;
    private String feedback;
}
