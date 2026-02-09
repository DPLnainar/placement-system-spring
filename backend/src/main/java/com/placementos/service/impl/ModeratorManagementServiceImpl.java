package com.placementos.service.impl;

import com.placementos.api.dto.ModeratorHandoverRequestDTO;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.repository.UserRepository;
import com.placementos.service.IModeratorManagementService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class ModeratorManagementServiceImpl implements IModeratorManagementService {

    private static final Logger log = LoggerFactory.getLogger(ModeratorManagementServiceImpl.class);

    private final UserRepository userRepository;

    public ModeratorManagementServiceImpl(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void handoverModerator(ModeratorHandoverRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Handover Moderator: {} -> {} for department {} in tenant {}",
                request.getOldModeratorId(), request.getNewModeratorId(), request.getDepartmentId(), tenantId);

        User oldMod = userRepository.findByIdAndTenantId(request.getOldModeratorId(), tenantId)
                .orElseThrow(() -> new RuntimeException("Old moderator not found"));

        User newMod = userRepository.findByIdAndTenantId(request.getNewModeratorId(), tenantId)
                .orElseThrow(() -> new RuntimeException("New moderator not found"));

        // Validate roles and departments
        if (oldMod.getRole() != UserRole.MODERATOR) {
            throw new RuntimeException("User " + request.getOldModeratorId() + " is not a Moderator");
        }

        // Deactivate old moderator (or demote them depending on policy, PRD says
        // deactivate)
        oldMod.setIsActive(false);
        userRepository.save(oldMod);

        // Promote new moderator
        newMod.setRole(UserRole.MODERATOR);
        newMod.setIsActive(true);
        // Ensure they belong to the department
        if (newMod.getDepartment() == null || !newMod.getDepartment().getId().equals(request.getDepartmentId())) {
            throw new RuntimeException("New moderator must belong to the target department");
        }

        userRepository.save(newMod);
        log.info("Moderator handover successful for department {}", request.getDepartmentId());
    }
}
