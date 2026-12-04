package com.cargoflow.backend.masterdata.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cargoflow.backend.api.ApiResponse;
import com.cargoflow.backend.masterdata.dto.VehicleResponse;
import com.cargoflow.backend.masterdata.service.VehicleService;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleService vehicleService;

    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    @GetMapping
    public ApiResponse<List<VehicleResponse>> findAll() {
        return ApiResponse.success(vehicleService.findAll());
    }
}
