package com.placementos.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for updating student profile
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class StudentProfileUpdateRequestDTO {

    private String firstName;
    private String lastName;
    private String phoneNumber; // Keeping for backward compatibility or mapping to primary
    private String primaryPhoneNumber;
    private String secondaryPhoneNumber; // Optional

    private String institutionEmail; // Optional
    private String primaryEmail;
    private String secondaryEmail;
    private String residentialAddress;
    private String accommodationType; // Enum as String
    private String rollNumber;
    private String collegeName;
    private Integer currentSemester;
    private java.util.Map<String, Double> semesterSGPA;

    private Double cgpa;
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

    private Integer graduationYear;
    private String academicEntryType;
    private java.util.List<String> skills;
    private String resumeS3Url;
    private String photoUrl;
    private String internships;
    private String extracurricularActivities;
    private String projects;
}
