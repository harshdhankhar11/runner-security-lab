package com.opspulse.service;

import com.opspulse.model.DeploymentRecord;
import com.opspulse.model.Status;
import com.opspulse.repository.DeploymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class OrchestrationServiceTest {

    @Mock
    private DeploymentRepository deploymentRepository;

    @InjectMocks
    private OrchestrationService orchestrationService;

    @Test
    public void testCreateDeploymentRecord() {
        DeploymentRecord record = new DeploymentRecord();
        record.setServiceName("test-service");

        when(deploymentRepository.save(any(DeploymentRecord.class))).thenAnswer(i -> i.getArguments()[0]);

        DeploymentRecord saved = orchestrationService.createDeploymentRecord(record);

        assertNotNull(saved.getCompletedAt());
        assertEquals("test-service", saved.getServiceName());
        verify(deploymentRepository, times(1)).save(record);
    }

    @Test
    public void testProcessGitHubWebhook() {
        Map<String, Object> payload = new HashMap<>();
        Map<String, Object> repo = new HashMap<>();
        repo.put("name", "github-repo");
        payload.put("repository", repo);
        payload.put("after", "abcdef");

        when(deploymentRepository.save(any(DeploymentRecord.class))).thenAnswer(i -> i.getArguments()[0]);

        DeploymentRecord record = orchestrationService.processGitHubWebhook(payload);

        assertEquals("github-repo", record.getServiceName());
        assertEquals("abcdef", record.getGitSha());
        assertEquals(Status.SUCCESS, record.getBuildStatus());
        verify(deploymentRepository, times(1)).save(any(DeploymentRecord.class));
    }
}
