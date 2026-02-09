package com.placementos.config;

import com.placementos.domain.entity.Department;
import com.placementos.domain.entity.StudentProfile;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.entity.enums.VerificationStatus;
import com.placementos.domain.repository.DepartmentRepository;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.domain.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class StudentDataFixRunner implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(StudentDataFixRunner.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final DepartmentRepository departmentRepository;

    public StudentDataFixRunner(UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            DepartmentRepository departmentRepository) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.departmentRepository = departmentRepository;
    }

    @Override
    @Transactional
    @SuppressWarnings("null")
    public void run(String... args) throws Exception {
        log.info("🚀 Starting StudentDataFixRunner...");

        List<User> students = userRepository.findAll().stream()
                .filter(u -> u.getRole() == UserRole.STUDENT)
                .toList();

        if (students.isEmpty()) {
            log.warn("⚠️ No students found in the database. Fix runner skipping.");
            return;
        }

        Department csDept = departmentRepository.findAll().stream()
                .filter(d -> "Computer Science and Engineering".equals(d.getName()))
                .findFirst()
                .orElse(null);

        if (csDept == null) {
            log.warn("⚠️ CS Department not found. Cannot fix student profiles.");
            return;
        }

        int count = 0;
        int placedCount = 0;
        for (User student : students) {
            if (!studentProfileRepository.existsByUserId(student.getId())) {
                // Ensure student is in CS department for the moderator to see them
                if (student.getDepartment() == null) {
                    student.setDepartment(csDept);
                    userRepository.save(student);
                }

                StudentProfile profile = StudentProfile.builder()
                        .user(student)
                        .tenantId(student.getTenantId())
                        .rollNumber(student.getEmail().split("@")[0].toUpperCase() + "101")
                        .department(student.getDepartment())
                        .cgpa(new BigDecimal("8.5"))
                        .activeBacklogs(0)
                        .verificationStatus(VerificationStatus.VERIFIED)
                        .isPlaced(placedCount < 2) // Mark first 2 students as placed
                        .profileCompletionPercentage(90)
                        .graduationYear(2025)
                        .build();

                studentProfileRepository.save(profile);
                count++;
                if (Boolean.TRUE.equals(profile.getIsPlaced())) {
                    placedCount++;
                }
                log.info("✅ Created profile for: {}", student.getEmail());
            }
        }

        log.info("🏁 StudentDataFixRunner COMPLETED. Created {} profiles, {} placed.", count, placedCount);
    }
}
