package com.opspulse.controller;

import com.opspulse.model.DeploymentRecord;
import com.opspulse.repository.DeploymentRepository;
import com.opspulse.service.OrchestrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class DashboardController {

    private final DeploymentRepository deploymentRepository;
    private final OrchestrationService orchestrationService;

    @GetMapping("/services/list")
    public ResponseEntity<List<DeploymentRecord>> listServices() {
        List<DeploymentRecord> records = deploymentRepository.findAll();
        return ResponseEntity.ok(records);
    }

    @GetMapping("/deployments/{id}")
    public ResponseEntity<DeploymentRecord> getDeployment(@PathVariable String id) {
        return deploymentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/deploy/trigger")
    public ResponseEntity<DeploymentRecord> triggerDeployment(@RequestBody Map<String, String> payload) {
        String serviceName = payload.get("serviceName");
        if (serviceName == null || serviceName.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        DeploymentRecord newDeployment = orchestrationService.triggerManualBuild(serviceName);
        return ResponseEntity.ok(newDeployment);
    }
}
