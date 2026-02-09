package com.placementos.service;

import com.placementos.domain.entity.ModeratorInvitation;
import java.util.List;
import java.util.UUID;

public interface IModeratorInvitationService {

    void inviteModerators(List<String> emails, UUID departmentId);

    ModeratorInvitation getInvitationByToken(String token);

    void acceptInvitation(String token, String password, String firstName, String lastName);

    List<ModeratorInvitation> getPendingInvitations();

    void cancelInvitation(UUID invitationId);
}
