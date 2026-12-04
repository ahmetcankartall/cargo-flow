package com.cargoflow.backend.masterdata.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.masterdata.entity.Vehicle;

public interface VehicleRepository extends JpaRepository<Vehicle, UUID> {

    List<Vehicle> findAllByArchivedAtIsNullOrderByPlateAsc();

    Optional<Vehicle> findByIdAndArchivedAtIsNull(UUID id);
}
