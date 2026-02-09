package com.placementos.domain.repository;

import com.placementos.domain.entity.InterviewSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface InterviewScheduleRepository extends JpaRepository<InterviewSchedule, UUID> {

    List<InterviewSchedule> findByApplicationId(UUID applicationId);

    List<InterviewSchedule> findByJobId(UUID jobId);

    List<InterviewSchedule> findByTenantIdAndScheduledTimeBetween(UUID tenantId, LocalDateTime start,
            LocalDateTime end);

    List<InterviewSchedule> findByApplicationStudentId(UUID studentId);
}
