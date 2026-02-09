package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

/**
 * DTO for updating an existing Company
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyUpdateRequestDTO {

    @Size(min = 2, max = 255, message = "Company name must be between 2 and 255 characters")
    private String name;

    @Size(min = 2, max = 50, message = "Company code must be between 2 and 50 characters")
    private String code;

    @Email(message = "Invalid email format")
    private String contactEmail;

    private String website;
    private String description;
    private String industry;
    private String location;
    private String contactPhone;
    private Integer totalEmployees;
    private Integer foundedYear;
    private String companySize;
    private String status;
    private Boolean isActive;

    private String email;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String country;
    private String logoS3Url;
}
