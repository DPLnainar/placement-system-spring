package com.placementos.service;

import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

public interface IStudentImportService {

    Map<String, Object> importStudents(MultipartFile file);

    java.util.List<com.placementos.api.dto.StudentInvitationDTO> parseStudents(MultipartFile file);
}
