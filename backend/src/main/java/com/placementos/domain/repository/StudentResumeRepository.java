package com.placementos.domain.repository;

import com.placementos.domain.entity.StudentResume;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudentResumeRepository extends JpaRepository<StudentResume, UUID> {

    List<StudentResume> findByStudentId(UUID studentId);

    Optional<StudentResume> findByResumeId(String resumeId);

    Optional<StudentResume> findByStudentIdAndResumeId(UUID studentId, String resumeId);

    List<StudentResume> findByStudent_UserId(UUID userId);

    boolean existsByStudentIdAndResumeId(UUID studentId, String resumeId);
}
