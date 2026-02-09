package com.placementos.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ModeratorHandoverRequestDTO {
    private UUID oldModeratorId;
    private UUID newModeratorId;
    private UUID departmentId;
}
