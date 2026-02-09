package com.placementos.service.impl;

import com.placementos.api.dto.DepartmentDTO;
import com.placementos.api.dto.DepartmentCreateRequestDTO;
import com.placementos.api.dto.DepartmentUpdateRequestDTO;
import com.placementos.api.exception.DepartmentNotFoundException;
import com.placementos.api.exception.UserNotFoundException;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.Department;
import com.placementos.domain.entity.User;
import com.placementos.domain.repository.DepartmentRepository;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.service.IDepartmentService;
// import lombok.RequiredArgsConstructor; // REMOVED
// import lombok.extern.slf4j.Slf4j; // REMOVED
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
// @RequiredArgsConstructor // REMOVED
// @Slf4j // REMOVED
@Transactional
@SuppressWarnings("null")
public class DepartmentServiceImpl implements IDepartmentService {

    private static final Logger log = LoggerFactory.getLogger(DepartmentServiceImpl.class);

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;

    public DepartmentServiceImpl(
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository) {
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
    }

    @Override
    @Transactional
    public List<DepartmentDTO> getAllDepartments() {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching all departments for tenant: {}", tenantId);

        List<Department> departments = departmentRepository.findByTenantIdOrderByNameAsc(tenantId);

        if (departments.isEmpty()) {
            log.info("No departments found for tenant {}. Seeding default departments.", tenantId);
            seedDefaultDepartments(tenantId);
            departments = departmentRepository.findByTenantIdOrderByNameAsc(tenantId);
        }

        return departments.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private void seedDefaultDepartments(UUID tenantId) {
        // Use interning to synchronize on the specific tenant ID string
        // This ensures thread-safety per tenant
        synchronized (tenantId.toString().intern()) {
            // Re-check inside synchronized block to handle concurrent requests
            if (!departmentRepository.findByTenantId(tenantId).isEmpty()) {
                log.info("Departments already seeded for tenant {} by another thread.", tenantId);
                return;
            }

            String[][] defaults = {
                    { "Computer Science & Engineering", "CSE" },
                    { "Information Technology", "IT" },
                    { "Electronics & Communication Engineering", "ECE" },
                    { "Mechanical Engineering", "ME" },
                    { "Electrical Engineering", "EE" },
                    { "Civil Engineering", "CE" }
            };

            for (String[] dept : defaults) {
                // Triple safety: check if specific code already exists
                if (!departmentRepository.existsByCodeAndTenantId(dept[1], tenantId)) {
                    Department d = Department.builder()
                            .tenantId(tenantId)
                            .name(dept[0])
                            .code(dept[1])
                            .description("Default Department for " + dept[1])
                            .isActive(true)
                            .build();
                    departmentRepository.save(d);
                }
            }
            log.info("Successfully seeded {} default departments for tenant {}", defaults.length, tenantId);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Page<DepartmentDTO> getAllDepartmentsPaginated(Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching paginated departments for tenant: {}, page: {}, size: {}",
                tenantId, pageable.getPageNumber(), pageable.getPageSize());

        Page<Department> departments = departmentRepository.findByTenantId(tenantId, pageable);
        return departments.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentDTO getDepartmentById(UUID departmentId) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching department by ID: {} for tenant: {}", departmentId, tenantId);

        Department department = departmentRepository.findByIdAndTenantId(departmentId, tenantId)
                .orElseThrow(() -> new DepartmentNotFoundException("Department not found with ID: " + departmentId));

        return mapToDTO(department);
    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentDTO getDepartmentByCode(String code) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching department by code: {} for tenant: {}", code, tenantId);

        Department department = departmentRepository.findByCodeAndTenantId(code, tenantId)
                .orElseThrow(() -> {
                    log.error("Department not found with code: {} for tenant: {}", code, tenantId);
                    throw new DepartmentNotFoundException("Department not found with code: " + code);
                });

        return mapToDTO(department);
    }

    @Override
    public DepartmentDTO createDepartment(DepartmentCreateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Creating department '{}' for tenant: {}", request.getName(), tenantId);

        // Validate required fields
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Department name is required");
        }
        if (request.getCode() == null || request.getCode().trim().isEmpty()) {
            throw new IllegalArgumentException("Department code is required");
        }

        // Check if department code already exists
        boolean codeExists = departmentRepository.existsByCodeAndTenantId(request.getCode().trim().toUpperCase(),
                tenantId);
        if (codeExists) {
            throw new IllegalArgumentException("Department code already exists: " + request.getCode());
        }

        // HOD validation if provided
        User hod = null;
        if (request.getHeadOfDepartmentId() != null) {
            hod = userRepository.findByIdAndTenantId(request.getHeadOfDepartmentId(), tenantId)
                    .orElseThrow(() -> new UserNotFoundException(
                            "HOD not found with ID: " + request.getHeadOfDepartmentId()));
            log.debug("Assigned HOD: {} {}", hod.getFirstName(), hod.getLastName());
        }

        Department department = Department.builder()
                .tenantId(tenantId)
                .name(request.getName().trim())
                .code(request.getCode().trim().toUpperCase())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .buildingLocation(request.getBuildingLocation() != null ? request.getBuildingLocation().trim() : null)
                .headOfDepartment(hod)
                .build();

        department = departmentRepository.save(department);
        log.info("Department created successfully with ID: {} and code: {}", department.getId(), department.getCode());

        return mapToDTO(department);
    }

    @Override
    public DepartmentDTO updateDepartment(UUID departmentId, DepartmentUpdateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Updating department: {} for tenant: {}", departmentId, tenantId);

        Department department = departmentRepository.findByIdAndTenantId(departmentId, tenantId)
                .orElseThrow(() -> new DepartmentNotFoundException("Department not found with ID: " + departmentId));

        // Update fields if provided
        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            department.setName(request.getName().trim());
            log.debug("Updated department name to: {}", request.getName());
        }
        if (request.getCode() != null && !request.getCode().trim().isEmpty()) {
            department.setCode(request.getCode().trim().toUpperCase());
            log.debug("Updated department code to: {}", request.getCode());
        }
        if (request.getDescription() != null) {
            department.setDescription(request.getDescription().trim());
        }
        if (request.getBuildingLocation() != null) {
            department.setBuildingLocation(request.getBuildingLocation().trim());
        }

        // Update HOD if provided
        if (request.getHeadOfDepartmentId() != null) {
            User hod = userRepository.findByIdAndTenantId(request.getHeadOfDepartmentId(), tenantId)
                    .orElseThrow(() -> new UserNotFoundException(
                            "HOD not found with ID: " + request.getHeadOfDepartmentId()));
            department.setHeadOfDepartment(hod);
            log.debug("Updated department HOD: {}", hod.getFirstName());
        }

        department = departmentRepository.save(department);
        log.info("Department updated successfully: {}", department.getId());

        return mapToDTO(department);
    }

    @Override
    public void deleteDepartment(UUID departmentId) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Attempting to delete department: {} for tenant: {}", departmentId, tenantId);

        Department department = departmentRepository.findByIdAndTenantId(departmentId, tenantId)
                .orElseThrow(() -> new DepartmentNotFoundException("Department not found with ID: " + departmentId));

        // Check if department has students
        Long studentCount = studentProfileRepository.countByDepartmentId(departmentId);
        if (studentCount > 0) {
            log.warn("Cannot delete department {} with {} students", departmentId, studentCount);
            throw new IllegalStateException("Cannot delete department with " + studentCount
                    + " students assigned. Please reassign students first.");
        }

        departmentRepository.delete(department);
        log.info("Department deleted successfully: {}", departmentId);
    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentDTO getDepartmentWithStats(UUID departmentId) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching department with stats: {} for tenant: {}", departmentId, tenantId);

        Department department = departmentRepository.findByIdAndTenantId(departmentId, tenantId)
                .orElseThrow(() -> new DepartmentNotFoundException("Department not found with ID: " + departmentId));

        DepartmentDTO dto = mapToDTO(department);

        // Add comprehensive statistics
        long totalStudents = studentProfileRepository.countByDepartmentId(departmentId);
        dto.setTotalStudents(totalStudents);

        log.debug("Department {} has {} students", departmentId, totalStudents);

        return dto;
    }

    /**
     * Map Department entity to DTO
     */
    private DepartmentDTO mapToDTO(Department department) {
        String hodName = department.getHeadOfDepartment() != null
                ? department.getHeadOfDepartment().getFirstName() + " " + department.getHeadOfDepartment().getLastName()
                : null;

        String hodEmail = department.getHeadOfDepartment() != null
                ? department.getHeadOfDepartment().getEmail()
                : null;

        UUID hodId = department.getHeadOfDepartment() != null
                ? department.getHeadOfDepartment().getId()
                : null;

        return DepartmentDTO.builder()
                .id(department.getId())
                .name(department.getName())
                .code(department.getCode())
                .description(department.getDescription())
                .buildingLocation(department.getBuildingLocation())
                .headOfDepartmentId(hodId)
                .hodName(hodName)
                .hodEmail(hodEmail)
                .createdAt(department.getCreatedAt())
                .updatedAt(department.getUpdatedAt())
                .build();
    }
}
