package com.placementos.service;

import com.placementos.api.dto.AnalyticsDTO;
import java.util.UUID;

public interface IAnalyticsService {
    AnalyticsDTO getCollegeAnalytics(UUID tenantId);

    AnalyticsDTO getDepartmentAnalytics(UUID tenantId, UUID departmentId);
}
