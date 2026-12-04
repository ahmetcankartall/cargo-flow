package com.cargoflow.backend.pricelists.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cargoflow.backend.pricelists.dto.PriceListResponse;
import com.cargoflow.backend.pricelists.entity.PriceList;
import com.cargoflow.backend.pricelists.entity.PriceListItem;
import com.cargoflow.backend.pricelists.repository.PriceListItemRepository;
import com.cargoflow.backend.pricelists.repository.PriceListRepository;

@Service
@Transactional(readOnly = true)
public class PriceListService {

    private final PriceListRepository priceListRepository;
    private final PriceListItemRepository priceListItemRepository;

    public PriceListService(
            PriceListRepository priceListRepository,
            PriceListItemRepository priceListItemRepository) {
        this.priceListRepository = priceListRepository;
        this.priceListItemRepository = priceListItemRepository;
    }

    public List<PriceListResponse> findAll() {
        List<PriceList> priceLists =
                priceListRepository.findByArchivedAtIsNullOrderByStartDateDesc();
        if (priceLists.isEmpty()) {
            return List.of();
        }

        List<UUID> priceListIds =
                priceLists.stream().map(PriceList::getId).toList();
        Map<UUID, List<PriceListItem>> itemsByPriceListId =
                priceListItemRepository
                        .findByPriceListIdInOrderByPriceListIdAscSortOrderAsc(priceListIds)
                        .stream()
                        .collect(Collectors.groupingBy(item -> item.getPriceList().getId()));

        return priceLists.stream()
                .map(priceList -> PriceListResponse.from(
                        priceList,
                        itemsByPriceListId.getOrDefault(priceList.getId(), List.of())))
                .toList();
    }
}
