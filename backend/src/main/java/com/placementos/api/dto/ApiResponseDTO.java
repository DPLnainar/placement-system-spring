package com.placementos.api.dto;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonFormat;

public class ApiResponseDTO<T> {
    private Boolean success;
    private String message;
    private T data;
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime timestamp;
    private String path;

    public ApiResponseDTO() {
    }

    public ApiResponseDTO(Boolean success, String message, T data, LocalDateTime timestamp, String path) {
        this.success = success;
        this.message = message;
        this.data = data;
        this.timestamp = timestamp;
        this.path = path;
    }

    public Boolean getSuccess() {
        return success;
    }

    public void setSuccess(Boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public static <T> ApiResponseDTO<T> success(T data, String message) {
        return new ApiResponseDTO<>(true, message, data, LocalDateTime.now(), null);
    }

    public static <T> ApiResponseDTO<T> success(T data) {
        return success(data, "Success");
    }

    public static <T> ApiResponseDTO<T> error(String message) {
        return new ApiResponseDTO<>(false, message, null, LocalDateTime.now(), null);
    }

    public static <T> ApiResponseDTOBuilder<T> builder() {
        return new ApiResponseDTOBuilder<>();
    }

    public static class ApiResponseDTOBuilder<T> {
        private Boolean success;
        private String message;
        private T data;
        private LocalDateTime timestamp;
        private String path;

        ApiResponseDTOBuilder() {
        }

        public ApiResponseDTOBuilder<T> success(Boolean success) {
            this.success = success;
            return this;
        }

        public ApiResponseDTOBuilder<T> message(String message) {
            this.message = message;
            return this;
        }

        public ApiResponseDTOBuilder<T> data(T data) {
            this.data = data;
            return this;
        }

        public ApiResponseDTOBuilder<T> timestamp(LocalDateTime timestamp) {
            this.timestamp = timestamp;
            return this;
        }

        public ApiResponseDTOBuilder<T> path(String path) {
            this.path = path;
            return this;
        }

        public ApiResponseDTO<T> build() {
            return new ApiResponseDTO<>(success, message, data, timestamp, path);
        }
    }
}
