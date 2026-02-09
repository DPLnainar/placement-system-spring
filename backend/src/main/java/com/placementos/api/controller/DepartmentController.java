package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.api.dto.DepartmentCreateRequestDTO;
import com.placementos.api.dto.DepartmentDTO;
import com.placementos.api.dto.DepartmentUpdateRequestDTO;
import com.placementos.service.IDepartmentService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/departments")
public class DepartmentController {

    private static final Logger log = LoggerFactory.getLogger(DepartmentController.class);

    private final IDepartmentService departmentService;

    public DepartmentController(IDepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    /**
     * Get all departments for the current tenant
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR', 'STUDENT')")
    public ResponseEntity<ApiResponseDTO<List<DepartmentDTO>>> getAllDepartments() {
        log.info("Request to get all departments");
        return ResponseEntity.ok(ApiResponseDTO.success(departmentService.getAllDepartments()));
    }

    /**
     * Get paginated departments
     */
    @GetMapping("/paginated")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<Page<DepartmentDTO>>> getAllDepartmentsPaginated(
            @PageableDefault(size = 20, sort = "name") Pageable pageable) {
        log.info("Request to get paginated departments");
        return ResponseEntity.ok(ApiResponseDTO.success(departmentService.getAllDepartmentsPaginated(pageable)));
    }

    /**
     * Get department by ID
     */
    @GetMapping("/{departmentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR', 'STUDENT')")
    public ResponseEntity<ApiResponseDTO<DepartmentDTO>> getDepartment(@PathVariable UUID departmentId) {
        log.info("Request to get department: {}", departmentId);
        return ResponseEntity.ok(ApiResponseDTO.success(departmentService.getDepartmentById(departmentId)));
    }

    /**
     * Create new department (ADMIN only)
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<DepartmentDTO>> createDepartment(
            @Valid @RequestBody DepartmentCreateRequestDTO request) {
        log.info("Request to create department: {}", request.getName());
        DepartmentDTO created = departmentService.createDepartment(request);
        return ResponseEntity.status(201).body(ApiResponseDTO.success(created, "Department created successfully"));
    }

    /**
     * Update department (ADMIN only)
     */
    @PutMapping("/{departmentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<DepartmentDTO>> updateDepartment(
            @PathVariable UUID departmentId,
            @Valid @RequestBody DepartmentUpdateRequestDTO request) {
        log.info("Request to update department: {}", departmentId);
        return ResponseEntity.ok(ApiResponseDTO.success(departmentService.updateDepartment(departmentId, request),
                "Department updated successfully"));
    }

    /**
     * Delete department (ADMIN only)
     */
    @DeleteMapping("/{departmentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<Void>> deleteDepartment(@PathVariable UUID departmentId) {
        log.info("Request to delete department: {}", departmentId);
        departmentService.deleteDepartment(departmentId);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Department deleted successfully"));
    }

    /**
     * Get department with statistics
     */
    @GetMapping("/{departmentId}/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR')")
    public ResponseEntity<ApiResponseDTO<DepartmentDTO>> getDepartmentWithStats(@PathVariable UUID departmentId) {
        log.info("Request to get department stats: {}", departmentId);
        return ResponseEntity.ok(ApiResponseDTO.success(departmentService.getDepartmentWithStats(departmentId)));
    }
}
