package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.UserDTO;
import com.placementos.domain.entity.StudentResume;
import com.placementos.service.IResumeService;
import com.placementos.service.IUserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/resume")
public class ResumeController {

    private final IResumeService resumeService;
    private final IUserService userService;

    public ResumeController(IResumeService resumeService, IUserService userService) {
        this.resumeService = resumeService;
        this.userService = userService;
    }

    @GetMapping("/sso")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseDTO<Map<String, String>>> getSSOToken(
            @AuthenticationPrincipal UserDetails userDetails) {
        UserDTO user = userService.getUserByEmail(userDetails.getUsername());

        String token = resumeService.generateSSOToken(user);
        return ResponseEntity.ok(ApiResponseDTO.success(Map.of("token", token)));
    }

    @PostMapping("/sync")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseDTO<StudentResume>> syncProfile(@AuthenticationPrincipal UserDetails userDetails) {
        UserDTO user = userService.getUserByEmail(userDetails.getUsername());

        // syncProfileToResume now accepts userId and handles profile lookup
        return ResponseEntity.ok(ApiResponseDTO.success(resumeService.syncProfileToResume(user.getId())));
    }

    @GetMapping("/list")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponseDTO<List<StudentResume>>> listResumes(
            @AuthenticationPrincipal UserDetails userDetails) {
        UserDTO user = userService.getUserByEmail(userDetails.getUsername());

        return ResponseEntity.ok(ApiResponseDTO.success(resumeService.getStudentResumes(user.getId())));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('MODERATOR', 'ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponseDTO<List<StudentResume>>> getStudentResumes(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID studentId) {
        return ResponseEntity.ok(ApiResponseDTO.success(resumeService.getStudentResumes(studentId)));
    }

    @PostMapping("/webhook/export")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> handleExportWebhook(
            @org.springframework.web.bind.annotation.RequestBody Map<String, Object> payload) {
        resumeService.handleResumeExport(payload);
        return ResponseEntity.ok().build();
    }
}
