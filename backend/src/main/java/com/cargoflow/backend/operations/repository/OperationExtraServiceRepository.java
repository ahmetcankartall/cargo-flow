package com.cargoflow.backend.operations.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.operations.entity.OperationExtraService;

public interface OperationExtraServiceRepository extends JpaRepository<OperationExtraService, UUID> {

    List<OperationExtraService> findByOperationIdOrderBySortOrderAsc(UUID operationId);

    long countByOperationId(UUID operationId);
}
