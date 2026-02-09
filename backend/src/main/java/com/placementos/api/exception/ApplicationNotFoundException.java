package com.placementos.api.exception;

public class ApplicationNotFoundException extends PlacementOsException {
    public ApplicationNotFoundException(String message) {
        super(message, "APPLICATION_NOT_FOUND");
    }
}
