package com.placementos.api.exception;

public class InvalidTokenException extends PlacementOsException {
    public InvalidTokenException(String message) {
        super(message, "INVALID_TOKEN");
    }
}
