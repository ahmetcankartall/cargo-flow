package com.cargoflow.backend.pricelists.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cargoflow.backend.api.ApiResponse;
import com.cargoflow.backend.pricelists.dto.PriceListResponse;
import com.cargoflow.backend.pricelists.service.PriceListService;

@RestController
@RequestMapping("/api/price-lists")
public class PriceListController {

    private final PriceListService priceListService;

    public PriceListController(PriceListService priceListService) {
        this.priceListService = priceListService;
    }

    @GetMapping
    public ApiResponse<List<PriceListResponse>> findAll() {
        return ApiResponse.success(priceListService.findAll());
    }
}
