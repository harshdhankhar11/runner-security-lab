package com.opspulse.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.opspulse.model.DeploymentRecord;
import com.opspulse.model.Status;
import com.opspulse.service.OrchestrationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.HashMap;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(WebhookController.class)
public class WebhookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private OrchestrationService orchestrationService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    public void testHandleGitHubWebhook() throws Exception {
        DeploymentRecord record = DeploymentRecord.builder()
                .serviceName("webhook-service")
                .gitSha("123456")
                .buildStatus(Status.SUCCESS)
                .build();

        when(orchestrationService.processGitHubWebhook(any())).thenReturn(record);

        Map<String, Object> payload = new HashMap<>();
        Map<String, Object> repo = new HashMap<>();
        repo.put("name", "webhook-service");
        payload.put("repository", repo);
        payload.put("after", "123456");

        mockMvc.perform(post("/api/v1/webhook/github")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(payload))
                .header("X-Hub-Signature-256", "sha256=123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.serviceName").value("webhook-service"));
    }
}
