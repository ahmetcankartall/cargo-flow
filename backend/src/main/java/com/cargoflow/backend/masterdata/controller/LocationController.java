package com.cargoflow.backend.masterdata.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cargoflow.backend.api.ApiResponse;
import com.cargoflow.backend.masterdata.dto.LocationResponse;
import com.cargoflow.backend.masterdata.service.LocationService;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping
    public ApiResponse<List<LocationResponse>> findAll() {
        return ApiResponse.success(locationService.findAll());
    }
}
