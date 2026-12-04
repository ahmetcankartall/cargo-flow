package com.cargoflow.backend.pricelists.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.pricelists.entity.PriceList;
import com.cargoflow.backend.pricelists.entity.PriceList.PriceListType;

public interface PriceListRepository extends JpaRepository<PriceList, UUID> {

    List<PriceList> findByArchivedAtIsNullOrderByStartDateDesc();

    Optional<PriceList> findByIdAndArchivedAtIsNull(UUID id);

    long countByArchivedAtIsNull();

    List<PriceList> findByListTypeAndArchivedAtIsNull(PriceListType listType);
}
