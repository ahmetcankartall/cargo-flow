package com.cargoflow.backend.masterdata.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cargoflow.backend.api.ApiResponse;
import com.cargoflow.backend.masterdata.dto.DriverResponse;
import com.cargoflow.backend.masterdata.service.DriverService;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    @GetMapping
    public ApiResponse<List<DriverResponse>> findAll() {
        return ApiResponse.success(driverService.findAll());
    }
}
