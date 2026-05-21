package com.opspulse.controller;

import com.opspulse.model.DeploymentRecord;
import com.opspulse.service.OrchestrationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/webhook")
@RequiredArgsConstructor
@Slf4j
public class WebhookController {

    private final OrchestrationService orchestrationService;

    @PostMapping("/github")
    public ResponseEntity<DeploymentRecord> handleGitHubWebhook(@RequestBody Map<String, Object> payload,
                                                                @RequestHeader(value = "X-Hub-Signature-256", required = false) String signature) {
        // Signature validation would be done here using the secret from application.yml
        log.info("Received GitHub Webhook");
        DeploymentRecord record = orchestrationService.processGitHubWebhook(payload);
        return ResponseEntity.ok(record);
    }
}
