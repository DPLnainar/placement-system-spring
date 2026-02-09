package com.placementos.api.controller;

import com.placementos.api.dto.ApiResponseDTO;
import com.placementos.domain.entity.SystemSetting;
import com.placementos.service.ISystemSettingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/settings")
public class SystemSettingController {

    private static final Logger log = LoggerFactory.getLogger(SystemSettingController.class);

    private final ISystemSettingService systemSettingService;

    public SystemSettingController(ISystemSettingService systemSettingService) {
        this.systemSettingService = systemSettingService;
    }

    /**
     * Get all settings for the current tenant
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<List<SystemSetting>>> getTenantSettings() {
        log.info("Request to get all tenant settings");
        return ResponseEntity.ok(ApiResponseDTO.success(systemSettingService.getTenantSettings()));
    }

    /**
     * Get specific setting by key
     */
    @GetMapping("/{key}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MODERATOR', 'STUDENT')")
    public ResponseEntity<ApiResponseDTO<SystemSetting>> getSetting(@PathVariable String key) {
        log.info("Request to get setting: {}", key);
        SystemSetting setting = systemSettingService.getSetting(key);
        return setting != null ? ResponseEntity.ok(ApiResponseDTO.success(setting))
                : ResponseEntity.status(404).body(ApiResponseDTO.error("Setting not found"));
    }

    /**
     * Update/Create setting by key (ADMIN only)
     */
    @PatchMapping("/{key}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<SystemSetting>> updateSetting(
            @PathVariable String key,
            @RequestBody Map<String, String> body) {

        String value = body.get("value");
        log.info("Request to update setting: {} to {}", key, value);
        return ResponseEntity.ok(
                ApiResponseDTO.success(systemSettingService.updateSetting(key, value), "Setting updated successfully"));
    }

    /**
     * Bulk update settings (ADMIN only)
     */
    @PostMapping("/bulk")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponseDTO<Void>> bulkUpdateSettings(@RequestBody Map<String, String> settings) {
        log.info("Request to bulk update {} settings", settings.size());
        systemSettingService.saveBulkSettings(settings);
        return ResponseEntity.ok(ApiResponseDTO.success(null, "Settings updated successfully"));
    }
}
