package com.placementos.service.impl;

import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.Department;
import com.placementos.domain.entity.ModeratorInvitation;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.repository.DepartmentRepository;
import com.placementos.domain.repository.ModeratorInvitationRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.service.IModeratorInvitationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
@SuppressWarnings("null")
public class ModeratorInvitationServiceImpl implements IModeratorInvitationService {

    private static final Logger log = LoggerFactory.getLogger(ModeratorInvitationServiceImpl.class);

    private final ModeratorInvitationRepository invitationRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final com.placementos.service.IEmailService emailService;

    public ModeratorInvitationServiceImpl(
            ModeratorInvitationRepository invitationRepository,
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            com.placementos.service.IEmailService emailService) {
        this.invitationRepository = invitationRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    @Override
    public void inviteModerators(List<String> emails, UUID departmentId) {
        UUID tenantId = TenantContext.getTenantId();
        log.info("Inviting {} moderators to department {}", emails.size(), departmentId);

        Department department = departmentRepository.findByIdAndTenantId(departmentId, tenantId)
                .orElseThrow(() -> new RuntimeException("Department not found"));

        for (String email : emails) {
            // Check if user already exists
            if (userRepository.existsByEmailAndTenantId(email, tenantId)) {
                log.warn("User already exists with email: {}", email);
                continue;
            }

            // Generate unique token
            String token = UUID.randomUUID().toString();

            ModeratorInvitation invitation = ModeratorInvitation.builder()
                    .tenantId(tenantId)
                    .email(email)
                    .department(department)
                    .token(token)
                    .expiresAt(LocalDateTime.now().plusDays(7))
                    .isUsed(false)
                    .build();

            invitationRepository.save(invitation);

            // Send Invitation Email
            String joinUrl = "http://localhost:4091/join?token=" + token;
            String subject = "Invitation to join Placement OS as Moderator";
            String body = String.format("""
                    Hello,

                    You have been invited to join the Placement OS platform as a moderator for the %s department.

                    Click the link below to accept the invitation and set up your account:
                    %s

                    This link will expire in 7 days.

                    Regards,
                    Placement OS Team
                    """, department.getName(), joinUrl);

            emailService.sendEmail(email, subject, body);

            log.info("Invitation generated and email sent to {}. Token: {}", email, token);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public ModeratorInvitation getInvitationByToken(String token) {
        return invitationRepository.findByToken(token)
                .filter(i -> !i.getIsUsed() && i.getExpiresAt().isAfter(LocalDateTime.now()))
                .orElseThrow(() -> new RuntimeException("Invalid or expired invitation token"));
    }

    @Override
    public void acceptInvitation(String token, String password, String firstName, String lastName) {
        ModeratorInvitation invitation = getInvitationByToken(token);

        log.info("Accepting invitation for email: {}", invitation.getEmail());

        // Create User
        User user = User.builder()
                .tenantId(invitation.getTenantId())
                .email(invitation.getEmail())
                .passwordHash(passwordEncoder.encode(password))
                .firstName(firstName)
                .lastName(lastName)
                .role(UserRole.MODERATOR)
                .department(invitation.getDepartment())
                .isActive(true)
                .isVerified(true)
                .build();

        userRepository.save(user);

        // Mark invitation as used
        invitation.setIsUsed(true);
        invitation.setAcceptedAt(LocalDateTime.now());
        invitationRepository.save(invitation);

        log.info("Moderator user created and invitation marked as used.");
    }

    @Override
    @Transactional(readOnly = true)
    public List<ModeratorInvitation> getPendingInvitations() {
        UUID tenantId = TenantContext.getTenantId();
        return invitationRepository.findByTenantId(tenantId);
    }

    @Override
    public void cancelInvitation(UUID invitationId) {
        UUID tenantId = TenantContext.getTenantId();
        ModeratorInvitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new RuntimeException("Invitation not found"));

        if (!invitation.getTenantId().equals(tenantId)) {
            throw new RuntimeException("Unauthorized");
        }

        invitationRepository.delete(invitation);
        log.info("Invitation cancelled: {}", invitationId);
    }
}
