package com.placementos.service;

import com.placementos.api.dto.InterviewCreateRequestDTO;
import com.placementos.api.dto.InterviewScheduleDTO;
import com.placementos.api.dto.InterviewUpdateRequestDTO;
import com.placementos.domain.entity.enums.InterviewStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface InterviewScheduleService {

    InterviewScheduleDTO scheduleInterview(InterviewCreateRequestDTO requestDTO, UUID organizerId);

    InterviewScheduleDTO updateInterview(UUID id, InterviewUpdateRequestDTO requestDTO);

    InterviewScheduleDTO updateStatus(UUID id, InterviewStatus status, String feedback);

    void cancelInterview(UUID id);

    InterviewScheduleDTO getInterviewById(UUID id);

    List<InterviewScheduleDTO> getInterviewsForApplication(UUID applicationId);

    List<InterviewScheduleDTO> getInterviewsForStudent(UUID studentId);

    List<InterviewScheduleDTO> getInterviewsForJob(UUID jobId);

    List<InterviewScheduleDTO> getInterviewsInDateRange(UUID tenantId, LocalDateTime start, LocalDateTime end);
}
