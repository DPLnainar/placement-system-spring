package com.placementos.domain.repository;

import com.placementos.domain.entity.SystemSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SystemSettingRepository extends JpaRepository<SystemSetting, UUID> {

    Optional<SystemSetting> findBySettingKeyAndTenantId(String settingKey, UUID tenantId);

    List<SystemSetting> findByTenantId(UUID tenantId);

    boolean existsBySettingKeyAndTenantId(String settingKey, UUID tenantId);
}
