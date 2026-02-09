package com.placementos.service.impl;

import com.placementos.api.dto.UserDTO;
import com.placementos.domain.entity.Application;
import com.placementos.domain.entity.StudentProfile;
import com.placementos.domain.entity.StudentResume;
import com.placementos.domain.repository.ApplicationRepository;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.domain.repository.StudentResumeRepository;
import com.placementos.service.IResumeService;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import software.amazon.awssdk.core.ResponseBytes;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectResponse;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Service
@RequiredArgsConstructor
public class ResumeServiceImpl implements IResumeService {

    private static final Logger log = LoggerFactory.getLogger(ResumeServiceImpl.class);

    private final StudentResumeRepository resumeRepository;
    private final StudentProfileRepository profileRepository;
    private final ApplicationRepository applicationRepository;
    private final S3Client s3Client;

    @Value("${reactive-resume.jwt-secret:secret}")
    private String jwtSecret;

    @Value("${reactive-resume.storage-bucket:resumes}")
    private String bucketName;

    @Override
    public String generateSSOToken(UserDTO user) {
        // Generate JWT for Reactive Resume
        // Claims typically required: id, email, name, role
        return Jwts.builder()
                .subject(user.getEmail())
                .claim("id", user.getId().toString())
                .claim("email", user.getEmail())
                .claim("name", user.getFirstName() + " " + user.getLastName())
                .claim("role", "USER") // Reactive Resume role
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(3600))) // 1 hour
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }

    @Override
    @Transactional
    public StudentResume syncProfileToResume(UUID userId) {
        StudentProfile profile = profileRepository.findByUser_Id(userId)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        // In a real integration, we would push this data to Reactive Resume API
        // For now, we create/update a local record to track it

        // Check if a default resume exists, else create one
        String defaultResumeId = "auto-" + userId; // Placeholder ID
        return resumeRepository.findByStudentIdAndResumeId(userId, defaultResumeId)
                .orElseGet(() -> {
                    StudentResume newResume = StudentResume.builder()
                            .student(profile)
                            .resumeId(defaultResumeId)
                            .title("Auto-Generated Resume")
                            .isVerified(false)
                            .createdAt(LocalDateTime.now())
                            .updatedAt(LocalDateTime.now())
                            .build();
                    StudentResume saved = resumeRepository.save(newResume);
                    if (saved == null) {
                        throw new RuntimeException("Failed to save resume");
                    }
                    return saved;
                });
    }

    @Override
    public List<StudentResume> getStudentResumes(UUID userId) {
        // First try to find by User ID directly if method exists, else via student
        // profile
        try {
            return resumeRepository.findByStudent_UserId(userId);
        } catch (Exception e) {
            // Fallback if the repository method assumes studentId is the profile ID
            StudentProfile profile = profileRepository.findByUser_Id(userId).orElse(null);
            if (profile != null) {
                return resumeRepository.findByStudentId(profile.getId());
            }
            return List.of();
        }
    }

    @Override
    @Transactional
    public void handleResumeExport(Map<String, Object> payload) {
        log.info("Received resume export webhook: {}", payload);
        // Payload structure depends on Reactive Resume webhook
        // Assuming: { "studentId": "...", "resumeId": "...", "url": "..." }

        try {
            // This logic needs to be adapted to the actual payload
            // For now, we just log it. implementation would involve:
            // 1. Extract studentId/userId
            // 2. Extract URL (S3 path)
            // 3. Update StudentResume entity
        } catch (Exception e) {
            log.error("Failed to process resume webhook", e);
        }
    }

    @Override
    public Resource exportResumesForJob(UUID jobId) {
        try {
            List<Application> applications = applicationRepository.findByJobId(jobId, Pageable.unpaged()).getContent();
            ByteArrayOutputStream baos = new ByteArrayOutputStream();

            try (ZipOutputStream zos = new ZipOutputStream(baos)) {
                for (Application app : applications) {
                    try {
                        UUID studentId = app.getStudent().getId();
                        // Get latest resume
                        List<StudentResume> resumes = getStudentResumes(studentId);
                        if (resumes.isEmpty())
                            continue;

                        // Prefer verified, else first
                        StudentResume resume = resumes.stream()
                                .filter(r -> Boolean.TRUE.equals(r.getIsVerified()))
                                .findFirst()
                                .orElse(resumes.get(0));

                        String fileUrl = resume.getPreviewUrl();
                        if (fileUrl == null || fileUrl.isEmpty())
                            continue;

                        // Extract key from URL if needed, or assume it's the key
                        // Assuming fileUrl is "http://.../bucket/key" or just "key"
                        String key = extractKeyFromUrl(fileUrl);

                        // Download from S3
                        ResponseBytes<GetObjectResponse> objectBytes = s3Client
                                .getObjectAsBytes(GetObjectRequest.builder()
                                        .bucket(bucketName)
                                        .key(key)
                                        .build());

                        String rollNumber = "N_A";
                        if (app.getStudent().getStudentProfile() != null) {
                            rollNumber = app.getStudent().getStudentProfile().getRollNumber();
                        }
                        String fileName = app.getStudent().getFirstName() + "_" + app.getStudent().getLastName() + "_"
                                + rollNumber + ".pdf";
                        ZipEntry entry = new ZipEntry(fileName);
                        zos.putNextEntry(entry);
                        zos.write(objectBytes.asByteArray());
                        zos.closeEntry();

                    } catch (Exception e) {
                        log.error("Failed to include resume for student {} in export", app.getStudent().getId(), e);
                    }
                }
            }

            byte[] zipBytes = baos.toByteArray();
            if (zipBytes == null || zipBytes.length == 0) {
                throw new RuntimeException("No resumes found to export");
            }
            return new ByteArrayResource(zipBytes);
        } catch (Exception e) {
            log.error("Failed to verify bulk export", e);
            throw new RuntimeException("Bulk export failed", e);
        }
    }

    private String extractKeyFromUrl(String url) {
        // Simple heuristic: if it contains the bucket name, take everything after it
        if (url.contains(bucketName + "/")) {
            return url.substring(url.indexOf(bucketName + "/") + bucketName.length() + 1);
        }
        return url; // Assume it is the key
    }
}
