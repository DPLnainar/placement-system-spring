package com.placementos.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDateTime;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponseDTO {
    private LocalDateTime timestamp;
    private int status;
    private String message;
    private String errorCode;
    private String path;
    private Map<String, Object> errorDetails;

    public ErrorResponseDTO() {
    }

    public ErrorResponseDTO(LocalDateTime timestamp, int status, String message, String errorCode, String path,
            Map<String, Object> errorDetails) {
        this.timestamp = timestamp;
        this.status = status;
        this.message = message;
        this.errorCode = errorCode;
        this.path = path;
        this.errorDetails = errorDetails;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public int getStatus() {
        return status;
    }

    public void setStatus(int status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public void setErrorCode(String errorCode) {
        this.errorCode = errorCode;
    }

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public Map<String, Object> getErrorDetails() {
        return errorDetails;
    }

    public void setErrorDetails(Map<String, Object> errorDetails) {
        this.errorDetails = errorDetails;
    }

    public static ErrorResponseDTOBuilder builder() {
        return new ErrorResponseDTOBuilder();
    }

    public static class ErrorResponseDTOBuilder {
        private LocalDateTime timestamp;
        private int status;
        private String message;
        private String errorCode;
        private String path;
        private Map<String, Object> errorDetails;

        ErrorResponseDTOBuilder() {
        }

        public ErrorResponseDTOBuilder timestamp(LocalDateTime timestamp) {
            this.timestamp = timestamp;
            return this;
        }

        public ErrorResponseDTOBuilder status(int status) {
            this.status = status;
            return this;
        }

        public ErrorResponseDTOBuilder message(String message) {
            this.message = message;
            return this;
        }

        public ErrorResponseDTOBuilder errorCode(String errorCode) {
            this.errorCode = errorCode;
            return this;
        }

        public ErrorResponseDTOBuilder path(String path) {
            this.path = path;
            return this;
        }

        public ErrorResponseDTOBuilder errorDetails(Map<String, Object> errorDetails) {
            this.errorDetails = errorDetails;
            return this;
        }

        public ErrorResponseDTO build() {
            return new ErrorResponseDTO(timestamp, status, message, errorCode, path, errorDetails);
        }
    }
}
