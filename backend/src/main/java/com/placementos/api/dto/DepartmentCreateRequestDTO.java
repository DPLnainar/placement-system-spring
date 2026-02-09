package com.placementos.api.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

/**
 * DTO for creating department
 */
public class DepartmentCreateRequestDTO {

    @NotBlank(message = "Department name is required")
    private String name;

    @NotBlank(message = "Department code is required")
    private String code;

    private String description;

    private String buildingLocation;

    private UUID headOfDepartmentId;

    public DepartmentCreateRequestDTO() {
    }

    public DepartmentCreateRequestDTO(String name, String code, String description, String buildingLocation,
            UUID headOfDepartmentId) {
        this.name = name;
        this.code = code;
        this.description = description;
        this.buildingLocation = buildingLocation;
        this.headOfDepartmentId = headOfDepartmentId;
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

    public static DepartmentCreateRequestDTOBuilder builder() {
        return new DepartmentCreateRequestDTOBuilder();
    }

    public static class DepartmentCreateRequestDTOBuilder {
        private String name;
        private String code;
        private String description;
        private String buildingLocation;
        private UUID headOfDepartmentId;

        DepartmentCreateRequestDTOBuilder() {
        }

        public DepartmentCreateRequestDTOBuilder name(String name) {
            this.name = name;
            return this;
        }

        public DepartmentCreateRequestDTOBuilder code(String code) {
            this.code = code;
            return this;
        }

        public DepartmentCreateRequestDTOBuilder description(String description) {
            this.description = description;
            return this;
        }

        public DepartmentCreateRequestDTOBuilder buildingLocation(String buildingLocation) {
            this.buildingLocation = buildingLocation;
            return this;
        }

        public DepartmentCreateRequestDTOBuilder headOfDepartmentId(UUID headOfDepartmentId) {
            this.headOfDepartmentId = headOfDepartmentId;
            return this;
        }

        public DepartmentCreateRequestDTO build() {
            return new DepartmentCreateRequestDTO(name, code, description, buildingLocation, headOfDepartmentId);
        }
    }
}
