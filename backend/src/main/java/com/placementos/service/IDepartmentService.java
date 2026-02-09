package com.placementos.service;

import com.placementos.api.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

/**
 * Service interface for department operations
 */
public interface IDepartmentService {

    /**
     * Get all departments in current tenant
     */
    List<DepartmentDTO> getAllDepartments();

    /**
     * Get all departments with pagination
     */
    Page<DepartmentDTO> getAllDepartmentsPaginated(Pageable pageable);

    /**
     * Get department by ID
     */
    DepartmentDTO getDepartmentById(UUID departmentId);

    /**
     * Get department by code
     */
    DepartmentDTO getDepartmentByCode(String code);

    /**
     * Create new department (ADMIN only)
     */
    DepartmentDTO createDepartment(DepartmentCreateRequestDTO request);

    /**
     * Update department (ADMIN or HOD)
     */
    DepartmentDTO updateDepartment(UUID departmentId, DepartmentUpdateRequestDTO request);

    /**
     * Delete department (ADMIN only, soft delete)
     */
    void deleteDepartment(UUID departmentId);

    /**
     * Get department with all student count
     */
    DepartmentDTO getDepartmentWithStats(UUID departmentId);
}
