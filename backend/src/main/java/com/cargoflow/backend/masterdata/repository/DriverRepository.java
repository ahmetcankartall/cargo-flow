package com.cargoflow.backend.masterdata.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.masterdata.entity.Driver;

public interface DriverRepository extends JpaRepository<Driver, UUID> {

    List<Driver> findAllByArchivedAtIsNullOrderByLastNameAscFirstNameAsc();

    Optional<Driver> findByIdAndArchivedAtIsNull(UUID id);
}
