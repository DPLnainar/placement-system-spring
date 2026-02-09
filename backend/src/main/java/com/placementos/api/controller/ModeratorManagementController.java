package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.ModeratorHandoverRequestDTO;
import com.placementos.service.IModeratorManagementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/management/moderators")
@Slf4j
@Tag(name = "Moderator Management", description = "Endpoints for Admin to manage moderators")
public class ModeratorManagementController {

    private final IModeratorManagementService moderatorManagementService;

    public ModeratorManagementController(IModeratorManagementService moderatorManagementService) {
        this.moderatorManagementService = moderatorManagementService;
    }

    @PostMapping("/handover")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Handover department management from one moderator to another")
    public ResponseEntity<ApiResponseDTO<Void>> handover(@RequestBody ModeratorHandoverRequestDTO request) {
        log.info("REST request to handover moderator for department: {}", request.getDepartmentId());
        moderatorManagementService.handoverModerator(request);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Moderator handover successful"));
    }
}
