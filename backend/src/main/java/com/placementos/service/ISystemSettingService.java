package com.placementos.service;

import com.placementos.domain.entity.SystemSetting;
import java.util.List;
import java.util.Map;

public interface ISystemSettingService {

    List<SystemSetting> getTenantSettings();

    SystemSetting getSetting(String key);

    SystemSetting updateSetting(String key, String value);

    void saveBulkSettings(Map<String, String> settings);
}
