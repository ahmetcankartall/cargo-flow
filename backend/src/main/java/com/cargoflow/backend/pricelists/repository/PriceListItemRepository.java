package com.cargoflow.backend.pricelists.repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.cargoflow.backend.pricelists.entity.PriceListItem;

public interface PriceListItemRepository extends JpaRepository<PriceListItem, UUID> {

    List<PriceListItem> findByPriceListIdOrderBySortOrderAsc(UUID priceListId);

    List<PriceListItem> findByPriceListIdInOrderByPriceListIdAscSortOrderAsc(
            Collection<UUID> priceListIds);

    long countByPriceListId(UUID priceListId);
}
