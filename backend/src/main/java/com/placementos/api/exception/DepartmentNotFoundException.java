package com.placementos.api.exception;

import java.util.UUID;

public class DepartmentNotFoundException extends PlacementOsException {
    public DepartmentNotFoundException(UUID departmentId) {
        super("Department not found with ID: " + departmentId, "DEPARTMENT_NOT_FOUND");
    }

    public DepartmentNotFoundException(String message) {
        super(message, "DEPARTMENT_NOT_FOUND");
    }
}
