package com.placementos.api.exception;

import java.util.UUID;

public class StudentProfileNotFoundException extends PlacementOsException {
    public StudentProfileNotFoundException(UUID studentId) {
        super("Student profile not found for user " + studentId, "STUDENT_PROFILE_NOT_FOUND");
    }

    public StudentProfileNotFoundException(String message) {
        super(message, "STUDENT_PROFILE_NOT_FOUND");
    }
}
