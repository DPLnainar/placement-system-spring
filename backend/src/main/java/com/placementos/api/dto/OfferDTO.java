package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OfferDTO {
    private UUID id;
    private UUID applicationId;
    private UUID jobId;
    private UUID studentId;
    private String studentName;
    private String studentEmail;
    private String jobTitle;
    private String companyName;
    private BigDecimal ctc;
    private BigDecimal baseSalary;
    private BigDecimal bonus;
    private LocalDateTime offerDate;
    private LocalDateTime expiryDate;
    private String status; // PENDING, ACCEPTED, REJECTED, EXPIRED
    private String offerLetterS3Url;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
