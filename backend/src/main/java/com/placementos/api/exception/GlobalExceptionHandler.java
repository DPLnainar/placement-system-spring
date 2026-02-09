package com.placementos.api.exception;

import com.placementos.api.dto.ErrorResponseDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

        private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

        /**
         * Handle custom PlacementOsException
         */
        @ExceptionHandler(PlacementOsException.class)
        public ResponseEntity<ErrorResponseDTO> handlePlacementOsException(
                        PlacementOsException ex, WebRequest request) {
                log.warn("PlacementOsException occurred: {} - {}", ex.getErrorCode(), ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.BAD_REQUEST.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
        }

        /**
         * Handle InvalidTokenException (expired, malformed, invalid signature)
         */
        @ExceptionHandler(InvalidTokenException.class)
        public ResponseEntity<ErrorResponseDTO> handleInvalidTokenException(
                        InvalidTokenException ex, WebRequest request) {
                log.warn("InvalidTokenException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.UNAUTHORIZED.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
        }

        /**
         * Handle UserAlreadyExistsException (duplicate signup)
         */
        @ExceptionHandler(UserAlreadyExistsException.class)
        public ResponseEntity<ErrorResponseDTO> handleUserAlreadyExistsException(
                        UserAlreadyExistsException ex, WebRequest request) {
                log.warn("UserAlreadyExistsException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.CONFLICT.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.CONFLICT);
        }

        /**
         * Handle InvalidCredentialsException (login failure)
         */
        @ExceptionHandler(InvalidCredentialsException.class)
        public ResponseEntity<ErrorResponseDTO> handleInvalidCredentialsException(
                        InvalidCredentialsException ex, WebRequest request) {
                log.warn("InvalidCredentialsException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.UNAUTHORIZED.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
        }

        /**
         * Handle UserNotFoundException
         */
        @ExceptionHandler(UserNotFoundException.class)
        public ResponseEntity<ErrorResponseDTO> handleUserNotFoundException(
                        UserNotFoundException ex, WebRequest request) {
                log.warn("UserNotFoundException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.NOT_FOUND.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
        }

        /**
         * Handle StudentProfileNotFoundException
         */
        @ExceptionHandler(StudentProfileNotFoundException.class)
        public ResponseEntity<ErrorResponseDTO> handleStudentProfileNotFoundException(
                        StudentProfileNotFoundException ex, WebRequest request) {
                log.warn("StudentProfileNotFoundException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.NOT_FOUND.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
        }

        /**
         * Handle DepartmentNotFoundException
         */
        @ExceptionHandler(DepartmentNotFoundException.class)
        public ResponseEntity<ErrorResponseDTO> handleDepartmentNotFoundException(
                        DepartmentNotFoundException ex, WebRequest request) {
                log.warn("DepartmentNotFoundException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.NOT_FOUND.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.NOT_FOUND);
        }

        /**
         * Handle InvalidRequestException
         */
        @ExceptionHandler(InvalidRequestException.class)
        public ResponseEntity<ErrorResponseDTO> handleInvalidRequestException(
                        InvalidRequestException ex, WebRequest request) {
                log.warn("InvalidRequestException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.BAD_REQUEST.value())
                                .message(ex.getMessage())
                                .errorCode(ex.getErrorCode())
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(ex.getErrorDetails())
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.BAD_REQUEST);
        }

        /**
         * Handle MethodArgumentNotValidException (validation failures in @Valid)
         */
        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<ErrorResponseDTO> handleMethodArgumentNotValidException(
                        MethodArgumentNotValidException ex, WebRequest request) {
                log.warn("MethodArgumentNotValidException occurred: {}", ex.getMessage());

                BindingResult bindingResult = ex.getBindingResult();
                Map<String, String> fieldErrors = new HashMap<>();

                for (FieldError error : bindingResult.getFieldErrors()) {
                        fieldErrors.put(error.getField(), error.getDefaultMessage());
                }

                Map<String, Object> errorDetails = new HashMap<>();
                errorDetails.put("validationErrors", fieldErrors);

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.UNPROCESSABLE_ENTITY.value())
                                .message("Validation failed")
                                .errorCode("VALIDATION_ERROR")
                                .path(request.getDescription(false).replace("uri=", ""))
                                .errorDetails(errorDetails)
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.UNPROCESSABLE_ENTITY);
        }

        /**
         * Handle AccessDeniedException (missing required role)
         */
        @ExceptionHandler(AccessDeniedException.class)
        public ResponseEntity<ErrorResponseDTO> handleAccessDeniedException(
                        AccessDeniedException ex, WebRequest request) {
                log.warn("AccessDeniedException occurred: {}", ex.getMessage());

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.FORBIDDEN.value())
                                .message("Access denied: insufficient permissions")
                                .errorCode("ACCESS_DENIED")
                                .path(request.getDescription(false).replace("uri=", ""))
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.FORBIDDEN);
        }

        /**
         * Handle all other generic exceptions
         */
        @ExceptionHandler(Exception.class)
        public ResponseEntity<ErrorResponseDTO> handleGenericException(
                        Exception ex, WebRequest request) {
                log.error("Unexpected exception occurred", ex);

                // DEBUG: Expose internal error for debugging
                String debugMessage = "Internal Error: " + ex.toString();

                ErrorResponseDTO errorResponse = ErrorResponseDTO.builder()
                                .timestamp(LocalDateTime.now())
                                .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
                                .message(debugMessage)
                                .errorCode("INTERNAL_SERVER_ERROR")
                                .path(request.getDescription(false).replace("uri=", ""))
                                .build();

                return new ResponseEntity<>(errorResponse, HttpStatus.INTERNAL_SERVER_ERROR);
        }
}
