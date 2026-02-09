package com.placementos.service.impl;

import com.placementos.api.dto.CompanyCreateRequestDTO;
import com.placementos.api.dto.CompanyDTO;
import com.placementos.api.dto.CompanyUpdateRequestDTO;
import com.placementos.core.multitenant.TenantContext;
import com.placementos.domain.entity.Company;
import com.placementos.domain.repository.CompanyRepository;
import com.placementos.domain.repository.JobRepository;
import com.placementos.service.ICompanyService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
@SuppressWarnings("null")
public class CompanyServiceImpl implements ICompanyService {

    private static final Logger log = LoggerFactory.getLogger(CompanyServiceImpl.class);

    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;

    public CompanyServiceImpl(CompanyRepository companyRepository, JobRepository jobRepository) {
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyDTO> getAllCompanies() {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByTenantId(tenantId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CompanyDTO> getAllCompaniesPaginated(Pageable pageable) {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByTenantId(tenantId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyDTO getCompanyById(UUID companyId) {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByIdAndTenantId(companyId, tenantId)
                .map(this::mapToDTO)
                .orElseThrow(() -> new RuntimeException("Company not found"));
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyDTO getCompanyByCode(String code) {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByCodeAndTenantId(code, tenantId)
                .map(this::mapToDTO)
                .orElseThrow(() -> new RuntimeException("Company not found with code: " + code));
    }

    @Override
    public CompanyDTO createCompany(CompanyCreateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();

        if (companyRepository.existsByCodeAndTenantId(request.getCode(), tenantId)) {
            throw new RuntimeException("Company code already exists");
        }

        Company company = Company.builder()
                .name(request.getName())
                .code(request.getCode().toUpperCase())
                .industry(request.getIndustry())
                .website(request.getWebsite())
                .contactEmail(request.getEmail() != null ? request.getEmail() : request.getContactEmail())
                .contactPhone(request.getPhone() != null ? request.getPhone() : request.getContactPhone())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .country(request.getCountry())
                .description(request.getDescription())
                .logoUrl(request.getLogoS3Url())
                .tenantId(tenantId)
                .status(Company.CompanyStatus.ACTIVE)
                .isVerified(true) // Default to verified for admin creation
                .isActive(true)
                .build();

        company = companyRepository.save(company);
        log.info("Created company : {} for tenant: {}", company.getName(), tenantId);
        return mapToDTO(company);
    }

    @Override
    public CompanyDTO updateCompany(UUID companyId, CompanyUpdateRequestDTO request) {
        UUID tenantId = TenantContext.getTenantId();
        Company company = companyRepository.findByIdAndTenantId(companyId, tenantId)
                .orElseThrow(() -> new RuntimeException("Company not found"));

        if (request.getName() != null)
            company.setName(request.getName());
        if (request.getIndustry() != null)
            company.setIndustry(request.getIndustry());
        if (request.getWebsite() != null)
            company.setWebsite(request.getWebsite());
        if (request.getEmail() != null)
            company.setContactEmail(request.getEmail());
        if (request.getPhone() != null)
            company.setContactPhone(request.getPhone());
        if (request.getAddress() != null)
            company.setAddress(request.getAddress());
        if (request.getCity() != null)
            company.setCity(request.getCity());
        if (request.getState() != null)
            company.setState(request.getState());
        if (request.getCountry() != null)
            company.setCountry(request.getCountry());
        if (request.getDescription() != null)
            company.setDescription(request.getDescription());
        if (request.getLogoS3Url() != null)
            company.setLogoUrl(request.getLogoS3Url());

        company = companyRepository.save(company);
        return mapToDTO(company);
    }

    @Override
    public void deleteCompany(UUID companyId) {
        UUID tenantId = TenantContext.getTenantId();
        Company company = companyRepository.findByIdAndTenantId(companyId, tenantId)
                .orElseThrow(() -> new RuntimeException("Company not found"));

        // Check if there are active jobs for this company
        long activeJobs = jobRepository.countByCompanyIdAndTenantIdAndIsActiveTrue(companyId, tenantId);
        if (activeJobs > 0) {
            throw new RuntimeException("Cannot delete company with active job postings");
        }

        company.setIsActive(false);
        company.setStatus(Company.CompanyStatus.INACTIVE);
        companyRepository.save(company);
    }

    @Override
    public CompanyDTO verifyCompany(UUID companyId) {
        UUID tenantId = TenantContext.getTenantId();
        Company company = companyRepository.findByIdAndTenantId(companyId, tenantId)
                .orElseThrow(() -> new RuntimeException("Company not found"));

        company.setIsVerified(true);
        company = companyRepository.save(company);
        return mapToDTO(company);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyDTO> getVerifiedCompanies() {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByTenantIdAndIsVerifiedTrue(tenantId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyDTO> searchCompaniesByName(String name) {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByTenantIdAndNameContainingIgnoreCase(tenantId, name).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyDTO> getCompaniesByIndustry(String industry) {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByTenantIdAndIndustry(tenantId, industry).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyDTO getCompanyWithStats(UUID companyId) {
        UUID tenantId = TenantContext.getTenantId();
        Company company = companyRepository.findByIdAndTenantId(companyId, tenantId)
                .orElseThrow(() -> new RuntimeException("Company not found"));

        CompanyDTO dto = mapToDTO(company);
        dto.setTotalDrives(jobRepository.countByCompanyIdAndTenantId(companyId, tenantId));
        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyDTO> getPendingVerificationCompanies() {
        UUID tenantId = TenantContext.getTenantId();
        return companyRepository.findByTenantIdAndIsVerifiedFalse(tenantId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CompanyDTO updateCompanyStatus(UUID companyId, String status) {
        UUID tenantId = TenantContext.getTenantId();
        Company company = companyRepository.findByIdAndTenantId(companyId, tenantId)
                .orElseThrow(() -> new RuntimeException("Company not found"));

        company.setStatus(Company.CompanyStatus.valueOf(status));
        company = companyRepository.save(company);
        return mapToDTO(company);
    }

    private CompanyDTO mapToDTO(Company company) {
        return CompanyDTO.builder()
                .id(company.getId())
                .name(company.getName())
                .code(company.getCode())
                .industry(company.getIndustry())
                .website(company.getWebsite())
                .email(company.getContactEmail())
                .phone(company.getContactPhone())
                .contactEmail(company.getContactEmail())
                .contactPhone(company.getContactPhone())
                .address(company.getAddress())
                .city(company.getCity())
                .state(company.getState())
                .country(company.getCountry())
                .description(company.getDescription())
                .logoS3Url(company.getLogoUrl())
                .logoUrl(company.getLogoUrl())
                .status(company.getStatus().name())
                .isVerified(company.getIsVerified())
                .isActive(company.getIsActive())
                .createdAt(company.getCreatedAt())
                .updatedAt(company.getUpdatedAt())
                .build();
    }
}
