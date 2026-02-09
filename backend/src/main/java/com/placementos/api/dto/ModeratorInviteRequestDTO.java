package com.placementos.api.dto;

import java.util.List;
import java.util.UUID;

public class ModeratorInviteRequestDTO {
    private List<String> emails;
    private UUID departmentId;

    public List<String> getEmails() {
        return emails;
    }

    public void setEmails(List<String> emails) {
        this.emails = emails;
    }

    public UUID getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(UUID departmentId) {
        this.departmentId = departmentId;
    }
}
