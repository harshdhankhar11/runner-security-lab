package com.opspulse.service;

import com.opspulse.model.DeploymentRecord;
import com.opspulse.model.Status;
import com.opspulse.repository.DeploymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrchestrationService {

    private final DeploymentRepository deploymentRepository;

    public DeploymentRecord createDeploymentRecord(DeploymentRecord record) {
        log.info("Creating new deployment record for service: {}", record.getServiceName());
        record.setCompletedAt(LocalDateTime.now());
        return deploymentRepository.save(record);
    }

    public DeploymentRecord processGitHubWebhook(Map<String, Object> payload) {
        log.info("Processing GitHub webhook payload");
        
        // Basic parsing assuming standard GitHub push payload structure
        String repoName = "unknown-repo";
        if (payload.containsKey("repository")) {
            Map<String, Object> repo = (Map<String, Object>) payload.get("repository");
            repoName = (String) repo.get("name");
        }

        String gitSha = "unknown-sha";
        if (payload.containsKey("after")) {
            gitSha = (String) payload.get("after");
        }

        List<String> mockLogs = Arrays.asList(
            "Checking out repository " + repoName,
            "Git SHA: " + gitSha,
            "Building Docker image...",
            "Running tests...",
            "Tests passed: 100%",
            "Pushing image to registry..."
        );

        DeploymentRecord record = DeploymentRecord.builder()
                .serviceName(repoName)
                .gitSha(gitSha)
                .buildStatus(Status.BUILDING)
                .testCoverage(95.5)
                .imageSizeMb(150)
                .logs(mockLogs)
                .completedAt(LocalDateTime.now())
                .build();
                
        // In reality, this might trigger async tasks and update status later.
        // For simplicity, we save it immediately as SUCCESS.
        record.setBuildStatus(Status.SUCCESS);
        return deploymentRepository.save(record);
    }

    public boolean handleManualRollback(String serviceName, String targetGitSha) {
        log.info("Initiating manual rollback for service: {} to Git SHA: {}", serviceName, targetGitSha);
        
        // Logic to trigger rollback scripts would go here
        log.info("Triggering internal scripts for rollback...");
        
        // Simulating rollback record
        DeploymentRecord rollbackRecord = DeploymentRecord.builder()
                .serviceName(serviceName)
                .gitSha(targetGitSha)
                .buildStatus(Status.SUCCESS)
                .logs(Arrays.asList("Rollback initiated", "Reverted to " + targetGitSha, "Rollback successful"))
                .completedAt(LocalDateTime.now())
                .build();
                
        deploymentRepository.save(rollbackRecord);
        return true;
    }

    public DeploymentRecord triggerManualBuild(String serviceName) {
        log.info("Triggering manual build for service: {}", serviceName);
        DeploymentRecord buildRecord = DeploymentRecord.builder()
                .serviceName(serviceName)
                .gitSha("manual-" + System.currentTimeMillis())
                .buildStatus(Status.BUILDING)
                .logs(Arrays.asList("Manual build triggered", "Building..."))
                .completedAt(LocalDateTime.now())
                .build();
                
        return deploymentRepository.save(buildRecord);
    }
}
