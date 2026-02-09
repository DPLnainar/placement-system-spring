package com.placementos.service;

import com.placementos.domain.entity.FileStorage;
import org.springframework.web.multipart.MultipartFile;
import java.io.InputStream;
import java.util.List;
import java.util.UUID;

public interface IFileStorageService {
    FileStorage uploadFile(UUID studentId, MultipartFile file, FileStorage.FileCategory category);

    InputStream downloadFile(UUID fileId);

    void deleteFile(UUID fileId);

    List<FileStorage> getStudentFiles(UUID studentId);

    FileStorage getFileMetadata(UUID fileId);

    String getPresignedUrl(String key);

    void preFetchArtifact(UUID fileId);
}
