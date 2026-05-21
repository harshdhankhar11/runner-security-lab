package com.opspulse.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.opspulse.model.DeploymentRecord;
import com.opspulse.model.Status;
import com.opspulse.repository.DeploymentRepository;
import com.opspulse.service.OrchestrationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DashboardController.class)
public class DashboardControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private DeploymentRepository deploymentRepository;

    @MockBean
    private OrchestrationService orchestrationService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    public void testListServices() throws Exception {
        DeploymentRecord record = DeploymentRecord.builder()
                .id("1")
                .serviceName("test-service")
                .buildStatus(Status.SUCCESS)
                .build();

        when(deploymentRepository.findAll()).thenReturn(Arrays.asList(record));

        mockMvc.perform(get("/api/v1/services/list"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].serviceName").value("test-service"));
    }

    @Test
    public void testGetDeployment() throws Exception {
        DeploymentRecord record = DeploymentRecord.builder()
                .id("1")
                .serviceName("test-service")
                .buildStatus(Status.BUILDING)
                .build();

        when(deploymentRepository.findById("1")).thenReturn(Optional.of(record));

        mockMvc.perform(get("/api/v1/deployments/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceName").value("test-service"))
                .andExpect(jsonPath("$.buildStatus").value("BUILDING"));
    }

    @Test
    public void testTriggerDeployment() throws Exception {
        DeploymentRecord record = DeploymentRecord.builder()
                .id("1")
                .serviceName("test-service")
                .buildStatus(Status.BUILDING)
                .build();

        when(orchestrationService.triggerManualBuild(anyString())).thenReturn(record);

        Map<String, String> payload = new HashMap<>();
        payload.put("serviceName", "test-service");

        mockMvc.perform(post("/api/v1/deploy/trigger")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceName").value("test-service"));
    }
}
