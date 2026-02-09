package com.placementos.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for Company entity
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CompanyDTO {

    private UUID id;
    private String name;
    private String code;
    private String website;
    private String description;
    private String industry;
    private String location;
    private String contactEmail;
    private String contactPhone;
    private String logoUrl;
    private String status;
    private Integer totalEmployees;
    private Integer foundedYear;
    private String companySize;
    private Boolean isVerified;
    private LocalDateTime verifiedAt;
    private UUID verifiedById;
    private String verifiedByName;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Additional fields for list views
    private Integer activeJobCount;
    private Integer totalApplications;
    private Long totalDrives;
    private String email;
    private String phone;
    private String logoS3Url;
    private String address;
    private String city;
    private String state;
    private String country;
}
