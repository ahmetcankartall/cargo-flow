package com.cargoflow.backend.masterdata.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.masterdata.entity.Location;

public interface LocationRepository extends JpaRepository<Location, UUID> {

    List<Location> findAllByArchivedAtIsNullOrderByNameAsc();

    Optional<Location> findByIdAndArchivedAtIsNull(UUID id);
}
