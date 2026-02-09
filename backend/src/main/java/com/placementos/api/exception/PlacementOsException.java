package com.placementos.api.exception;

import org.springframework.http.HttpStatus;

/**
 * Base exception for PlacementOS application
 */
public class PlacementOsException extends RuntimeException {

    private final String errorCode;
    private final HttpStatus httpStatus;
    private final java.util.Map<String, Object> errorDetails;

    public PlacementOsException(String message) {
        super(message);
        this.errorCode = "PLACEMENT_OS_ERROR";
        this.httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        this.errorDetails = null;
    }

    public PlacementOsException(String message, String errorCode) {
        super(message);
        this.errorCode = errorCode;
        this.httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        this.errorDetails = null;
    }

    public PlacementOsException(String message, String errorCode, HttpStatus httpStatus) {
        super(message);
        this.errorCode = errorCode;
        this.httpStatus = httpStatus;
        this.errorDetails = null;
    }

    public PlacementOsException(String message, String errorCode, java.util.Map<String, Object> errorDetails) {
        super(message);
        this.errorCode = errorCode;
        this.httpStatus = HttpStatus.BAD_REQUEST;
        this.errorDetails = errorDetails;
    }

    public PlacementOsException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = "PLACEMENT_OS_ERROR";
        this.httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
        this.errorDetails = null;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public HttpStatus getHttpStatus() {
        return httpStatus;
    }

    public java.util.Map<String, Object> getErrorDetails() {
        return errorDetails;
    }
}
