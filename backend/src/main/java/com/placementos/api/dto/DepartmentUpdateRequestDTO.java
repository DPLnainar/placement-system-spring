package com.placementos.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.UUID;

/**
 * DTO for updating department
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DepartmentUpdateRequestDTO {

    private String name;

    private String code;

    private String description;

    private String buildingLocation;

    private UUID headOfDepartmentId;

    public DepartmentUpdateRequestDTO() {
    }

    public DepartmentUpdateRequestDTO(String name, String code, String description, String buildingLocation,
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

    public static DepartmentUpdateRequestDTOBuilder builder() {
        return new DepartmentUpdateRequestDTOBuilder();
    }

    public static class DepartmentUpdateRequestDTOBuilder {
        private String name;
        private String code;
        private String description;
        private String buildingLocation;
        private UUID headOfDepartmentId;

        DepartmentUpdateRequestDTOBuilder() {
        }

        public DepartmentUpdateRequestDTOBuilder name(String name) {
            this.name = name;
            return this;
        }

        public DepartmentUpdateRequestDTOBuilder code(String code) {
            this.code = code;
            return this;
        }

        public DepartmentUpdateRequestDTOBuilder description(String description) {
            this.description = description;
            return this;
        }

        public DepartmentUpdateRequestDTOBuilder buildingLocation(String buildingLocation) {
            this.buildingLocation = buildingLocation;
            return this;
        }

        public DepartmentUpdateRequestDTOBuilder headOfDepartmentId(UUID headOfDepartmentId) {
            this.headOfDepartmentId = headOfDepartmentId;
            return this;
        }

        public DepartmentUpdateRequestDTO build() {
            return new DepartmentUpdateRequestDTO(name, code, description, buildingLocation, headOfDepartmentId);
        }
    }
}
