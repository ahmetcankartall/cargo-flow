package com.cargoflow.backend.pricelists.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import com.cargoflow.backend.pricelists.entity.PriceList;
import com.cargoflow.backend.pricelists.entity.PriceListItem;

public record PriceListResponse(
        UUID id,
        PriceList.PriceListStatus status,
        PriceList.PriceListType listType,
        String listName,
        String customerName,
        String subcontractorName,
        LocalDate startDate,
        LocalDate endDate,
        String description,
        List<PriceItem> prices) {

    public static PriceListResponse from(PriceList priceList, List<PriceListItem> items) {
        return new PriceListResponse(
                priceList.getId(),
                priceList.getStatus(),
                priceList.getListType(),
                priceList.getListName(),
                priceList.getCustomer() == null ? null : priceList.getCustomer().getName(),
                priceList.getSubcontractor() == null
                        ? null
                        : priceList.getSubcontractor().getName(),
                priceList.getStartDate(),
                priceList.getEndDate(),
                priceList.getDescription(),
                items.stream()
                        .map(item -> new PriceItem(
                                item.getSortOrder(),
                                item.getAmount(),
                                item.getCurrency()))
                        .toList());
    }

    public record PriceItem(
            Integer sortOrder,
            BigDecimal amount,
            PriceListItem.Currency currency) {
    }
}
