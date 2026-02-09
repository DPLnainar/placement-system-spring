package com.placementos.api.exception;

public class UserAlreadyExistsException extends PlacementOsException {
    public UserAlreadyExistsException(String email) {
        super("User with email " + email + " already exists", "USER_ALREADY_EXISTS");
    }
}
