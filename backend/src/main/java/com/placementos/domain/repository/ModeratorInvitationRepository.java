package com.placementos.domain.repository;

import com.placementos.domain.entity.ModeratorInvitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ModeratorInvitationRepository extends JpaRepository<ModeratorInvitation, UUID> {

    Optional<ModeratorInvitation> findByToken(String token);

    List<ModeratorInvitation> findByTenantId(UUID tenantId);

    List<ModeratorInvitation> findByEmailAndTenantId(String email, UUID tenantId);
}
