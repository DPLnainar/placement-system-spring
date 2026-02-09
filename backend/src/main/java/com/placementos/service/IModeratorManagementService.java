package com.placementos.service;

import com.placementos.api.dto.ModeratorHandoverRequestDTO;

public interface IModeratorManagementService {
    void handoverModerator(ModeratorHandoverRequestDTO request);
}
