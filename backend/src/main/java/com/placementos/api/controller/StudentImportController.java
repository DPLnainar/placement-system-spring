package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.service.IStudentImportService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/students/import")
public class StudentImportController {

    private static final Logger log = LoggerFactory.getLogger(StudentImportController.class);

    private final IStudentImportService studentImportService;

    public StudentImportController(IStudentImportService studentImportService) {
        this.studentImportService = studentImportService;
    }

    /**
     * Upload and import students from Excel or CSV
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Map<String, Object>>> importStudents(
            @RequestParam("file") MultipartFile file) {
        log.info("Request to import students from file: {}", file.getOriginalFilename());
        Map<String, Object> result = studentImportService.importStudents(file);
        return ResponseEntity.ok(ApiResponseDTO.success(result, "Students imported successfully"));
    }
}
