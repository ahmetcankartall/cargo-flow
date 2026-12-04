package com.cargoflow.backend.operations.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record OperationLookupResponse(
        List<CustomerOption> customers,
        List<VehicleOption> vehicles,
        List<DriverOption> drivers,
        List<SubcontractorOption> subcontractors,
        List<LocationOption> locations) {

    public record CustomerOption(UUID id, String name) {
    }

    public record VehicleOption(
            UUID id,
            String plate,
            String vehicleType,
            String groupName,
            String brand,
            String model,
            Short year,
            Short seatCount) {
    }

    public record DriverOption(UUID id, String firstName, String lastName) {
    }

    public record SubcontractorOption(UUID id, String name) {
    }

    public record LocationOption(
            UUID id,
            String code,
            String name,
            String city,
            String district,
            String address,
            String type,
            BigDecimal latitude,
            BigDecimal longitude) {
    }
}
