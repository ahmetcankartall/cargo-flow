package com.cargoflow.backend.operations.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.operations.entity.Operation;

public interface OperationRepository extends JpaRepository<Operation, UUID> {

    @EntityGraph(attributePaths = {"customer", "startLocation", "endLocation"})
    List<Operation> findByDeletedAtIsNullOrderByStartDateDescStartTimeDesc();

    Optional<Operation> findByIdAndDeletedAtIsNull(UUID id);

    List<Operation> findByCustomerIdAndDeletedAtIsNull(UUID customerId);

    long countByDeletedAtIsNull();
}
