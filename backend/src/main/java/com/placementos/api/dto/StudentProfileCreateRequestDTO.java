package com.placementos.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

/**
 * DTO for creating student profile
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class StudentProfileCreateRequestDTO {

    @NotNull(message = "User ID is required")
    private UUID userId;

    @NotBlank(message = "Roll number is required")
    private String rollNumber;

    @NotNull(message = "Department ID is required")
    private UUID departmentId;

    @NotNull(message = "CGPA is required")
    @Min(value = 0, message = "CGPA must be >= 0")
    private Double cgpa;

    @NotNull(message = "Active backlogs count is required")
    @Min(value = 0, message = "Active backlogs cannot be negative")
    private Integer activeBacklogs;

    private Double tenthPercentage;
    private String tenthSchool;
    private String tenthBoard;
    private Integer tenthPassingYear;

    private Double twelfthPercentage;
    private String twelfthSchool;
    private String twelfthBoard;
    private Integer twelfthPassingYear;

    private Double diplomaPercentage;
    private String diplomaCollege;
    private String diplomaBranch;
    private Integer diplomaYear;

    private String primaryPhoneNumber;
    private String secondaryPhoneNumber;
    private String institutionEmail;
    private String primaryEmail;
    private String secondaryEmail;

    private String residentialAddress;
    private String accommodationType; // AccommodationType enum as string

    private Integer currentSemester;
    private String collegeName;
    private Integer graduationYear;
    private String academicEntryType; // AcademicEntryType enum as string

    private java.util.List<String> skills;
    private String internships; // JSON string
    private String extracurricularActivities; // JSON string
    private String projects; // JSON string
    private String semesterSGPA; // JSON string

    private String resumeS3Url;
}
