package com.placementos.api.exception;

import java.util.UUID;

public class UserNotFoundException extends PlacementOsException {
    public UserNotFoundException(UUID userId) {
        super("User with ID " + userId + " not found", "USER_NOT_FOUND");
    }
    
    public UserNotFoundException(String email) {
        super("User with email " + email + " not found", "USER_NOT_FOUND");
    }
}
