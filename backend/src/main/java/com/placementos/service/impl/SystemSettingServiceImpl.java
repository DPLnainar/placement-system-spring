package com.placementos.service.impl;

import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.SystemSetting;
import com.placementos.domain.repository.SystemSettingRepository;
import com.placementos.service.ISystemSettingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional
public class SystemSettingServiceImpl implements ISystemSettingService {

    private static final Logger log = LoggerFactory.getLogger(SystemSettingServiceImpl.class);

    private final SystemSettingRepository systemSettingRepository;

    public SystemSettingServiceImpl(SystemSettingRepository systemSettingRepository) {
        this.systemSettingRepository = systemSettingRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<SystemSetting> getTenantSettings() {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Fetching all settings for tenant: {}", tenantId);
        return systemSettingRepository.findByTenantId(tenantId);
    }

    @Override
    @Transactional(readOnly = true)
    public SystemSetting getSetting(String key) {
        UUID tenantId = TenantContext.getTenantId();
        return systemSettingRepository.findBySettingKeyAndTenantId(key, tenantId)
                .orElse(null);
    }

    @Override
    public SystemSetting updateSetting(String key, String value) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Updating setting {} for tenant {}", key, tenantId);

        SystemSetting setting = systemSettingRepository.findBySettingKeyAndTenantId(key, tenantId)
                .orElse(SystemSetting.builder()
                        .settingKey(key)
                        .tenantId(tenantId)
                        .isEditable(true)
                        .settingType(SystemSetting.SettingType.STRING)
                        .build());

        setting.setSettingValue(value);
        return systemSettingRepository.save(setting);
    }

    @Override
    public void saveBulkSettings(Map<String, String> settings) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Bulk saving {} settings for tenant {}", settings.size(), tenantId);

        settings.forEach(this::updateSetting);
    }
}
