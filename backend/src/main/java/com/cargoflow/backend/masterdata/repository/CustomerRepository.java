package com.cargoflow.backend.masterdata.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.masterdata.entity.Customer;

public interface CustomerRepository extends JpaRepository<Customer, UUID> {

    List<Customer> findAllByArchivedAtIsNullOrderByNameAsc();

    Optional<Customer> findByIdAndArchivedAtIsNull(UUID id);
}
