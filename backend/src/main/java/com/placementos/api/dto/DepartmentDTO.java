package com.placementos.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for department information
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DepartmentDTO {
    private UUID id;
    private String name;
    private String code;
    private String description;
    private String buildingLocation;
    private UUID headOfDepartmentId;
    private String hodName;
    private String hodEmail;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long studentCount;
    private Long activeStudentsCount;
    private Long totalStudents;

    public DepartmentDTO() {
    }

    public DepartmentDTO(UUID id, String name, String code, String description, String buildingLocation,
            UUID headOfDepartmentId, String hodName, String hodEmail, LocalDateTime createdAt, LocalDateTime updatedAt,
            Long studentCount, Long activeStudentsCount, Long totalStudents) {
        this.id = id;
        this.name = name;
        this.code = code;
        this.description = description;
        this.buildingLocation = buildingLocation;
        this.headOfDepartmentId = headOfDepartmentId;
        this.hodName = hodName;
        this.hodEmail = hodEmail;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.studentCount = studentCount;
        this.activeStudentsCount = activeStudentsCount;
        this.totalStudents = totalStudents;
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getBuildingLocation() {
        return buildingLocation;
    }

    public void setBuildingLocation(String buildingLocation) {
        this.buildingLocation = buildingLocation;
    }

    public UUID getHeadOfDepartmentId() {
        return headOfDepartmentId;
    }

    public void setHeadOfDepartmentId(UUID headOfDepartmentId) {
        this.headOfDepartmentId = headOfDepartmentId;
    }

    public String getHodName() {
        return hodName;
    }

    public void setHodName(String hodName) {
        this.hodName = hodName;
    }

    public String getHodEmail() {
        return hodEmail;
    }

    public void setHodEmail(String hodEmail) {
        this.hodEmail = hodEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Long getStudentCount() {
        return studentCount;
    }

    public void setStudentCount(Long studentCount) {
        this.studentCount = studentCount;
    }

    public Long getActiveStudentsCount() {
        return activeStudentsCount;
    }

    public void setActiveStudentsCount(Long activeStudentsCount) {
        this.activeStudentsCount = activeStudentsCount;
    }

    public Long getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(Long totalStudents) {
        this.totalStudents = totalStudents;
    }

    public static DepartmentDTOBuilder builder() {
        return new DepartmentDTOBuilder();
    }

    public static class DepartmentDTOBuilder {
        private UUID id;
        private String name;
        private String code;
        private String description;
        private String buildingLocation;
        private UUID headOfDepartmentId;
        private String hodName;
        private String hodEmail;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private Long studentCount;
        private Long activeStudentsCount;
        private Long totalStudents;

        DepartmentDTOBuilder() {
        }

        public DepartmentDTOBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public DepartmentDTOBuilder name(String name) {
            this.name = name;
            return this;
        }

        public DepartmentDTOBuilder code(String code) {
            this.code = code;
            return this;
        }

        public DepartmentDTOBuilder description(String description) {
            this.description = description;
            return this;
        }

        public DepartmentDTOBuilder buildingLocation(String buildingLocation) {
            this.buildingLocation = buildingLocation;
            return this;
        }

        public DepartmentDTOBuilder headOfDepartmentId(UUID headOfDepartmentId) {
            this.headOfDepartmentId = headOfDepartmentId;
            return this;
        }

        public DepartmentDTOBuilder hodName(String hodName) {
            this.hodName = hodName;
            return this;
        }

        public DepartmentDTOBuilder hodEmail(String hodEmail) {
            this.hodEmail = hodEmail;
            return this;
        }

        public DepartmentDTOBuilder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public DepartmentDTOBuilder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public DepartmentDTOBuilder studentCount(Long studentCount) {
            this.studentCount = studentCount;
            return this;
        }

        public DepartmentDTOBuilder activeStudentsCount(Long activeStudentsCount) {
            this.activeStudentsCount = activeStudentsCount;
            return this;
        }

        public DepartmentDTOBuilder totalStudents(Long totalStudents) {
            this.totalStudents = totalStudents;
            return this;
        }

        public DepartmentDTO build() {
            return new DepartmentDTO(id, name, code, description, buildingLocation, headOfDepartmentId, hodName,
                    hodEmail, createdAt, updatedAt, studentCount, activeStudentsCount, totalStudents);
        }
    }
}
