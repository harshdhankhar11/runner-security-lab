package com.opspulse.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "deployments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeploymentRecord {
    @Id
    private String id;
    private String serviceName;
    private String gitSha;
    private Status buildStatus;
    private double testCoverage;
    private int imageSizeMb;
    private List<String> logs;
    private LocalDateTime completedAt;
}
