package com.placementos.service.impl;

import com.placementos.api.dto.InterviewCreateRequestDTO;
import com.placementos.api.dto.InterviewScheduleDTO;
import com.placementos.api.dto.InterviewUpdateRequestDTO;
import com.placementos.api.exception.ApplicationNotFoundException;
import com.placementos.api.exception.InvalidRequestException;
import com.placementos.api.exception.UserNotFoundException;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.Application;
import com.placementos.domain.entity.ApplicationStatus;
import com.placementos.domain.entity.InterviewSchedule;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.InterviewStatus;
import com.placementos.domain.repository.ApplicationRepository;
import com.placementos.domain.repository.InterviewScheduleRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.service.InterviewScheduleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InterviewScheduleServiceImpl implements InterviewScheduleService {

    private final InterviewScheduleRepository interviewScheduleRepository;
    private final ApplicationRepository applicationRepository; // Assuming this exists
    private final UserRepository userRepository; // Assuming this exists

    @Override
    @Transactional
    public InterviewScheduleDTO scheduleInterview(InterviewCreateRequestDTO request, UUID organizerId) {
        // 1. Validate Application
        Application application = applicationRepository
                .findById(Objects.requireNonNull(request.getApplicationId(), "Application ID cannot be null"))
                .orElseThrow(() -> new ApplicationNotFoundException(
                        "Application not found with ID: " + request.getApplicationId()));

        // 2. Validate Organizer
        User organizer = userRepository.findById(Objects.requireNonNull(organizerId, "Organizer ID cannot be null"))
                .orElseThrow(() -> new UserNotFoundException(organizerId));

        // 3. Create Interview Entity
        InterviewSchedule interview = InterviewSchedule.builder()
                .application(application)
                .job(application.getJob())
                .organizer(organizer)
                .roundType(request.getRoundType())
                .scheduledTime(request.getScheduledTime())
                .durationMinutes(request.getDurationMinutes())
                .meetingLink(request.getMeetingLink())
                .location(request.getLocation())
                .status(InterviewStatus.SCHEDULED)
                .tenantId(TenantContext.getTenantId()) // Set current tenant
                .build();

        // 4. Save
        @SuppressWarnings("null")
        InterviewSchedule savedInterview = Objects.requireNonNull(interviewScheduleRepository.save(interview));

        // 5. Update Application Status (Optional, good practice to reflect progress)
        // Only update if it's currently APPLIED or SHORTLISTED without previous
        // interviews?
        // For simplicity, we can update status to INTERVIEW_SCHEDULED
        if (application.getStatus() == ApplicationStatus.APPLIED
                || application.getStatus() == ApplicationStatus.SHORTLISTED) {
            application.setStatus(ApplicationStatus.INTERVIEW_SCHEDULED);
            applicationRepository.save(application);
        }

        log.info("Scheduled interview {} for application {}", savedInterview.getId(), application.getId());

        return mapToDTO(savedInterview);
    }

    @Override
    @Transactional
    public InterviewScheduleDTO updateInterview(UUID id, InterviewUpdateRequestDTO request) {
        InterviewSchedule interview = getInterviewEntity(id);

        if (request.getRoundType() != null)
            interview.setRoundType(request.getRoundType());
        if (request.getScheduledTime() != null)
            interview.setScheduledTime(request.getScheduledTime());
        if (request.getDurationMinutes() != null)
            interview.setDurationMinutes(request.getDurationMinutes());
        if (request.getMeetingLink() != null)
            interview.setMeetingLink(request.getMeetingLink());
        if (request.getLocation() != null)
            interview.setLocation(request.getLocation());
        if (request.getStatus() != null)
            interview.setStatus(request.getStatus());
        if (request.getFeedback() != null)
            interview.setFeedback(request.getFeedback());

        @SuppressWarnings("null")
        InterviewSchedule updatedInterview = Objects.requireNonNull(interviewScheduleRepository.save(interview));
        log.info("Updated interview {}", id);
        return mapToDTO(updatedInterview);
    }

    @Override
    @Transactional
    public InterviewScheduleDTO updateStatus(UUID id, InterviewStatus status, String feedback) {
        InterviewSchedule interview = getInterviewEntity(id);
        interview.setStatus(status);
        if (feedback != null && !feedback.isEmpty()) {
            interview.setFeedback(feedback);
        }

        // If completed, maybe update application status? Or leave it to manual update?
        // Let's keep it simple for now.

        InterviewSchedule updatedInterview = interviewScheduleRepository.save(interview);
        return mapToDTO(updatedInterview);
    }

    @Override
    @Transactional
    public void cancelInterview(UUID id) {
        InterviewSchedule interview = getInterviewEntity(id);
        interview.setStatus(InterviewStatus.CANCELLED);
        interviewScheduleRepository.save(interview);
        log.info("Cancelled interview {}", id);
    }

    @Override
    public InterviewScheduleDTO getInterviewById(UUID id) {
        return mapToDTO(getInterviewEntity(id));
    }

    @Override
    public List<InterviewScheduleDTO> getInterviewsForApplication(UUID applicationId) {
        return interviewScheduleRepository.findByApplicationId(applicationId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<InterviewScheduleDTO> getInterviewsForStudent(UUID studentId) {
        return interviewScheduleRepository.findByApplicationStudentId(studentId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<InterviewScheduleDTO> getInterviewsForJob(UUID jobId) {
        return interviewScheduleRepository.findByJobId(jobId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<InterviewScheduleDTO> getInterviewsInDateRange(UUID tenantId, LocalDateTime start, LocalDateTime end) {
        return interviewScheduleRepository.findByTenantIdAndScheduledTimeBetween(tenantId, start, end).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private InterviewSchedule getInterviewEntity(UUID id) {
        return interviewScheduleRepository.findById(Objects.requireNonNull(id, "Interview ID cannot be null"))
                .orElseThrow(
                        () -> new InvalidRequestException("Interview not found with ID: " + id, "INTERVIEW_NOT_FOUND"));
    }

    private InterviewScheduleDTO mapToDTO(InterviewSchedule entity) {
        return InterviewScheduleDTO.builder()
                .id(entity.getId())
                .applicationId(entity.getApplication().getId())
                .jobId(entity.getJob().getId())
                .jobTitle(entity.getJob() != null ? entity.getJob().getRole() : null) // Assuming Job has title/role
                .companyName(entity.getJob().getCompany() != null ? entity.getJob().getCompany().getName() : null)
                .studentId(entity.getApplication().getStudent().getId())
                .studentName(entity.getApplication().getStudent().getFirstName() + " "
                        + entity.getApplication().getStudent().getLastName())
                .organizerId(entity.getOrganizer().getId())
                .organizerName(entity.getOrganizer().getFirstName() + " " + entity.getOrganizer().getLastName())
                .roundType(entity.getRoundType())
                .scheduledTime(entity.getScheduledTime())
                .durationMinutes(entity.getDurationMinutes())
                .meetingLink(entity.getMeetingLink())
                .location(entity.getLocation())
                .status(entity.getStatus())
                .feedback(entity.getFeedback())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
