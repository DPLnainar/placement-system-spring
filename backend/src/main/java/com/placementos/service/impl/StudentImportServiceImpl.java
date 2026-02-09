package com.placementos.service.impl;

import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.Department;
import com.placementos.domain.entity.StudentProfile;
import com.placementos.domain.entity.User;
import com.placementos.domain.entity.enums.UserRole;
import com.placementos.domain.entity.enums.VerificationStatus;
import com.placementos.domain.repository.DepartmentRepository;
import com.placementos.domain.repository.StudentProfileRepository;
import com.placementos.domain.repository.UserRepository;
import com.placementos.service.IStudentImportService;
// import com.placementos.service.IAuthService; // REMOVED
import com.placementos.core.security.SecurityUtil;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DateUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.UUID;

@Service
@Transactional
@SuppressWarnings("null")
public class StudentImportServiceImpl implements IStudentImportService {

    private static final Logger log = LoggerFactory.getLogger(StudentImportServiceImpl.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentImportServiceImpl(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            DepartmentRepository departmentRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public Map<String, Object> importStudents(MultipartFile file) {
        UUID tenantId = TenantContext.getTenantId();
        String contentType = file.getContentType();

        log.info("Importing students for tenant {}. File: {}, Content-Type: {}",
                tenantId, file.getOriginalFilename(), contentType);

        List<Map<String, String>> data = new ArrayList<>();

        try {
            if (contentType != null && (contentType.contains("csv") || file.getOriginalFilename().endsWith(".csv"))) {
                data = parseCsv(file);
            } else if (contentType != null && (contentType.contains("excel") || contentType.contains("spreadsheetml")
                    || file.getOriginalFilename().endsWith(".xlsx") || file.getOriginalFilename().endsWith(".xls"))) {
                data = parseExcel(file);
            } else {
                throw new RuntimeException("Unsupported file type: " + contentType);
            }
        } catch (Exception e) {
            log.error("Failed to parse file", e);
            throw new RuntimeException("Failed to parse file: " + e.getMessage());
        }

        return processImport(data, tenantId);
    }

    @Override
    public List<com.placementos.api.dto.StudentInvitationDTO> parseStudents(MultipartFile file) {
        String contentType = file.getContentType();
        List<Map<String, String>> data;

        try {
            if (contentType != null && (contentType.contains("csv") || file.getOriginalFilename().endsWith(".csv"))) {
                data = parseCsv(file);
            } else if (contentType != null && (contentType.contains("excel") || contentType.contains("spreadsheetml")
                    || file.getOriginalFilename().endsWith(".xlsx") || file.getOriginalFilename().endsWith(".xls"))) {
                data = parseExcel(file);
            } else {
                throw new RuntimeException("Unsupported file type: " + contentType);
            }

            List<com.placementos.api.dto.StudentInvitationDTO> students = new ArrayList<>();
            for (Map<String, String> row : data) {
                String email = row.get("email");
                String rollNumber = row.get("rollnumber");
                if (rollNumber == null)
                    rollNumber = row.get("roll number");

                String firstName = row.get("firstname");
                if (firstName == null)
                    firstName = row.get("first name");

                String lastName = row.get("lastname");
                if (lastName == null)
                    lastName = row.get("last name");

                if (email != null && rollNumber != null) {
                    students.add(com.placementos.api.dto.StudentInvitationDTO.builder()
                            .email(email.trim())
                            .rollNumber(rollNumber.trim())
                            .firstName(firstName != null ? firstName.trim() : "Student")
                            .lastName(lastName != null ? lastName.trim() : "")
                            .build());
                }
            }
            return students;
        } catch (Exception e) {
            log.error("Failed to parse file", e);
            throw new RuntimeException("Failed to parse file: " + e.getMessage());
        }
    }

    private List<Map<String, String>> parseCsv(MultipartFile file) throws Exception {
        List<Map<String, String>> result = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream()));
                CSVParser csvParser = new CSVParser(reader,
                        CSVFormat.Builder.create(CSVFormat.DEFAULT)
                                .setHeader()
                                .setSkipHeaderRecord(true)
                                .setIgnoreHeaderCase(true)
                                .setTrim(true)
                                .build())) {

            for (CSVRecord record : csvParser) {
                result.add(record.toMap());
            }
        }
        return result;
    }

    private List<Map<String, String>> parseExcel(MultipartFile file) throws Exception {
        List<Map<String, String>> result = new ArrayList<>();
        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            Row headerRow = sheet.getRow(0);
            if (headerRow == null)
                return result;

            List<String> headers = new ArrayList<>();
            for (Cell cell : headerRow) {
                headers.add(getCellValueAsString(cell).trim().toLowerCase());
            }

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null)
                    continue;

                Map<String, String> rowData = new HashMap<>();
                for (int j = 0; j < headers.size(); j++) {
                    Cell cell = row.getCell(j);
                    rowData.put(headers.get(j), getCellValueAsString(cell));
                }
                result.add(rowData);
            }
        }
        return result;
    }

    private String getCellValueAsString(Cell cell) {
        if (cell == null)
            return "";
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell))
                    return cell.getDateCellValue().toString();
                return String.valueOf(cell.getNumericCellValue());
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                return cell.getCellFormula();
            default:
                return "";
        }
    }

    private Map<String, Object> processImport(List<Map<String, String>> data, UUID tenantId) {
        int successCount = 0;
        int failureCount = 0;
        List<String> errors = new ArrayList<>();

        String defaultPassword = passwordEncoder.encode("Student@123");

        for (int i = 0; i < data.size(); i++) {
            Map<String, String> row = data.get(i);
            try {
                String email = row.get("email");
                String rollNumber = row.get("rollnumber");
                if (rollNumber == null)
                    rollNumber = row.get("roll number");

                String firstName = row.get("firstname");
                if (firstName == null)
                    firstName = row.get("first name");

                String lastName = row.get("lastname");
                if (lastName == null)
                    lastName = row.get("last name");

                String deptCode = row.get("department");
                if (deptCode == null)
                    deptCode = row.get("dept");

                if (email == null || rollNumber == null) {
                    throw new RuntimeException("Email and Roll Number are required");
                }

                if (userRepository.existsByEmailAndTenantId(email, tenantId)) {
                    throw new RuntimeException("User with email " + email + " already exists");
                }

                Department dept = null;
                if (SecurityUtil.hasAuthority("ROLE_MODERATOR")) {
                    UUID modDeptId = SecurityUtil.getCurrentUserDepartmentId();
                    if (modDeptId != null) {
                        dept = departmentRepository.findById(modDeptId).orElse(null);
                    }
                }

                if (dept == null && deptCode != null && !deptCode.isEmpty()) {
                    dept = departmentRepository.findByCodeAndTenantId(deptCode.trim().toUpperCase(), tenantId)
                            .orElse(null);
                }

                User user = User.builder()
                        .tenantId(tenantId)
                        .email(email.trim())
                        .passwordHash(defaultPassword)
                        .firstName(firstName != null ? firstName.trim() : "Student")
                        .lastName(lastName != null ? lastName.trim() : "")
                        .role(UserRole.STUDENT)
                        .isActive(true)
                        .isVerified(false)
                        .department(dept)
                        .build();

                user = userRepository.save(user);

                StudentProfile profile = StudentProfile.builder()
                        .user(user)
                        .tenantId(tenantId)
                        .rollNumber(rollNumber.trim())
                        .department(dept)
                        .verificationStatus(VerificationStatus.PENDING)
                        .isPlaced(false)
                        .activeBacklogs(0)
                        .profileCompletionPercentage(10)
                        .build();

                // Optional GPA and Percentages
                profile.setCgpa(parseBigDecimal(row.get("cgpa")));
                profile.setTenthPercentage(parseBigDecimal(row.get("tenthpercentage")));
                if (profile.getTenthPercentage() == null)
                    profile.setTenthPercentage(parseBigDecimal(row.get("10th percentage")));

                profile.setTwelfthPercentage(parseBigDecimal(row.get("twelfthpercentage")));
                if (profile.getTwelfthPercentage() == null)
                    profile.setTwelfthPercentage(parseBigDecimal(row.get("12th percentage")));

                String gradYearStr = row.get("graduationyear");
                if (gradYearStr == null)
                    gradYearStr = row.get("graduation year");
                if (gradYearStr != null && !gradYearStr.isEmpty()) {
                    try {
                        profile.setGraduationYear(Double.valueOf(gradYearStr).intValue());
                    } catch (Exception e) {
                    }
                }

                String phone = row.get("phone");
                if (phone == null)
                    phone = row.get("phonenumber");
                if (phone != null && !phone.isEmpty()) {
                    user.setPhoneNumber(phone.trim());
                    userRepository.save(user);
                }

                studentProfileRepository.save(profile);
                successCount++;

            } catch (Exception e) {
                failureCount++;
                errors.add("Row " + (i + 1) + ": " + e.getMessage());
                log.error("Failed to import student at row {}: {}", i + 1, e.getMessage());
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("total", data.size());
        result.put("success", successCount);
        result.put("failure", failureCount);
        result.put("errors", errors);

        return result;
    }

    private BigDecimal parseBigDecimal(String val) {
        if (val == null || val.isEmpty())
            return null;
        try {
            return new BigDecimal(val.trim());
        } catch (Exception e) {
            return null;
        }
    }
}
