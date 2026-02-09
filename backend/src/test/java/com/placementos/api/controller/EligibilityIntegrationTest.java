package com.placementos.api.controller;

import com.placementos.api.dto.JobDTO;
import com.placementos.api.dto.StudentJobEligibilityDTO;
import com.placementos.service.IJobService;
import com.placementos.service.IUserService;
import com.placementos.security.JwtTokenProvider; // Added
import org.springframework.security.core.userdetails.UserDetailsService; // Added
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(JobController.class)
public class EligibilityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IJobService jobService;

    // Required for security configuration even if mocked user is used
    @MockBean
    private JwtTokenProvider jwtTokenProvider; // Changed
    @MockBean
    private UserDetailsService userDetailsService; // Added
    @MockBean
    private IUserService userService;

    @Test
    @WithMockUser
    public void checkEligibility_ShouldReturnBoolean() throws Exception {
        UUID jobId = UUID.randomUUID();
        UUID studentId = UUID.randomUUID();

        when(jobService.checkEligibility(studentId, jobId)).thenReturn(true);

        mockMvc.perform(get("/api/v1/jobs/{jobId}/check-eligibility/{studentId}", jobId, studentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").value(true));
    }

    @Test
    @WithMockUser
    public void getEligibilityDetail_ShouldReturnDetails() throws Exception {
        UUID jobId = UUID.randomUUID();
        UUID studentId = UUID.randomUUID();
        StudentJobEligibilityDTO details = StudentJobEligibilityDTO.builder()
                .jobId(jobId)
                .eligible(false)
                .reasons(List.of("Low CGPA"))
                .build();

        when(jobService.checkEligibilityDetailed(studentId, jobId)).thenReturn(details);

        mockMvc.perform(get("/api/v1/jobs/{jobId}/eligibility-detail/{studentId}", jobId, studentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.eligible").value(false))
                .andExpect(jsonPath("$.data.reasons[0]").value("Low CGPA"));
    }

    @Test
    @WithMockUser
    public void getEligibleJobs_ShouldReturnList() throws Exception {
        UUID studentId = UUID.randomUUID();
        JobDTO job = JobDTO.builder()
                .id(UUID.randomUUID())
                .role("Software Engineer")
                .build();

        when(jobService.getEligibleJobsForStudent(studentId)).thenReturn(Collections.singletonList(job));

        mockMvc.perform(get("/api/v1/jobs/eligible/{studentId}", studentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].role").value("Software Engineer"));
    }
}
