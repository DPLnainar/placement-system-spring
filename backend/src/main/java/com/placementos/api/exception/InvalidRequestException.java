package com.placementos.api.exception;

import java.util.Map;

public class InvalidRequestException extends PlacementOsException {
    public InvalidRequestException(String message, Map<String, Object> errorDetails) {
        super(message, "INVALID_REQUEST", errorDetails);
    }

    public InvalidRequestException(String message, String errorCode) {
        super(message, errorCode);
    }
}
