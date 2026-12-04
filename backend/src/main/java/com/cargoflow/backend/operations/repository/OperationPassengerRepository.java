package com.cargoflow.backend.operations.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.operations.entity.OperationPassenger;

public interface OperationPassengerRepository extends JpaRepository<OperationPassenger, UUID> {

    List<OperationPassenger> findByOperationIdOrderBySortOrderAsc(UUID operationId);

    long countByOperationId(UUID operationId);
}
