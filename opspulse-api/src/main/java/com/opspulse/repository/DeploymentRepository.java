package com.opspulse.repository;

import com.opspulse.model.DeploymentRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeploymentRepository extends MongoRepository<DeploymentRecord, String> {
    Optional<DeploymentRecord> findTopByServiceNameOrderByCompletedAtDesc(String serviceName);
    List<DeploymentRecord> findByServiceName(String serviceName);
}
