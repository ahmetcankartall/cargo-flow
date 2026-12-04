package com.cargoflow.backend.masterdata.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.masterdata.entity.Subcontractor;

public interface SubcontractorRepository extends JpaRepository<Subcontractor, UUID> {

    List<Subcontractor> findAllByArchivedAtIsNullOrderByNameAsc();

    Optional<Subcontractor> findByIdAndArchivedAtIsNull(UUID id);
}
