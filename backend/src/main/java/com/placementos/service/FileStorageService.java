package com.placementos.service;

import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.FileStorage;
import com.placementos.domain.repository.FileStorageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;

import java.io.IOException;
import java.io.InputStream;
import java.time.Duration;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
@Transactional
public class FileStorageService implements IFileStorageService {

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final FileStorageRepository fileStorageRepository;

    @Value("${cloud.aws.s3.bucket-name}")
    private String bucketName;

    @Override
    public FileStorage uploadFile(UUID studentId, MultipartFile file, FileStorage.FileCategory category) {
        UUID tenantId = TenantContext.getTenantId();
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.lastIndexOf(".") > 0) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        // Generate S3 Key: tenantId/studentId/category/uuid.ext
        String key = String.format("%s/%s/%s/%s%s",
                tenantId, studentId, category.name().toLowerCase(), UUID.randomUUID(), extension);

        try {
            PutObjectRequest putOb = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType(file.getContentType())
                    .build();

            s3Client.putObject(putOb, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

            // Store metadata in DB
            FileStorage fileStorage = FileStorage.builder()
                    .studentId(studentId)
                    .tenantId(tenantId)
                    .fileName(key) // We store the S3 key as fileName or filePath
                    .originalFileName(originalFilename)
                    .filePath(key) // Using key as path
                    .fileType(file.getContentType())
                    .fileSize(file.getSize())
                    .fileCategory(category)
                    .isVerified(false)
                    .build();

            @SuppressWarnings("null")
            FileStorage savedFile = fileStorageRepository.save(fileStorage);
            return Objects.requireNonNull(savedFile);

        } catch (IOException e) {
            log.error("Failed to upload file to S3", e);
            throw new RuntimeException("Failed to upload file to S3", e);
        }
    }

    @Override
    public InputStream downloadFile(UUID fileId) {
        // This is used for internal processing or if we want to stream bytes.
        // For frontend, we prefer presigned URLs.
        // But implementing interface contract:
        FileStorage fileStorage = getFileMetadata(fileId);

        try {
            return s3Client.getObject(GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(fileStorage.getFilePath())
                    .build());
        } catch (Exception e) {
            throw new RuntimeException("Failed to download file from S3", e);
        }
    }

    @Override
    public void deleteFile(UUID fileId) {
        FileStorage fileStorage = getFileMetadata(fileId);
        try {
            s3Client.deleteObject(builder -> builder.bucket(bucketName).key(fileStorage.getFilePath()));
            fileStorageRepository.delete(Objects.requireNonNull(fileStorage));
        } catch (Exception e) {
            log.error("Failed to delete file from S3/DB", e);
        }
    }

    @Override
    public List<FileStorage> getStudentFiles(UUID studentId) {
        UUID tenantId = TenantContext.getTenantId();
        return fileStorageRepository.findByStudentIdAndTenantId(studentId, tenantId);
    }

    // Additional method for generating presigned URLs (can be used by controllers)
    @Override
    public String getPresignedUrl(String key) {
        if (key == null || key.trim().isEmpty()) {
            return null;
        }

        try {
            GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();

            GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                    .signatureDuration(Duration.ofMinutes(60))
                    .getObjectRequest(getObjectRequest)
                    .build();

            PresignedGetObjectRequest presignedRequest = s3Presigner.presignGetObject(presignRequest);
            String url = presignedRequest.url().toString();
            log.debug("Generated presigned URL for key {}: {}", key, url);
            return url;
        } catch (Exception e) {
            log.error("Failed to generate presigned URL for S3 key: {}", key, e);
            // Fallback to null or original key to prevent 500 error?
            // Better to fix the root cause, but for now let's see the error.
            throw e;
        }
    }

    @Override
    public FileStorage getFileMetadata(UUID fileId) {
        UUID tenantId = TenantContext.getTenantId(); // Ensure tenant isolation
        // If fileId is passed, we might need to verify tenant.
        // Repository default findById doesn't check tenant.
        // But assuming files are unique globally or we trust the ID handling.
        // Ideally we should check tenant.
        return fileStorageRepository.findById(Objects.requireNonNull(fileId, "File ID cannot be null"))
                .filter(f -> f.getTenantId().equals(tenantId))
                .orElseThrow(() -> new RuntimeException("File not found or access denied"));
    }

    @Override
    public void preFetchArtifact(UUID fileId) {
        // No-op for S3
    }

}
