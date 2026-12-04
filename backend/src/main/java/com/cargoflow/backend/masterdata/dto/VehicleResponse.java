package com.cargoflow.backend.masterdata.dto;

import java.util.UUID;

import com.cargoflow.backend.masterdata.entity.Vehicle;

public record VehicleResponse(
        UUID id,
        String plate,
        String vehicleType,
        String groupName,
        String brand,
        String model,
        Short year,
        Short seatCount) {

    public static VehicleResponse from(Vehicle vehicle) {
        return new VehicleResponse(
                vehicle.getId(),
                vehicle.getPlate(),
                vehicle.getVehicleType(),
                vehicle.getGroupName(),
                vehicle.getBrand(),
                vehicle.getModel(),
                vehicle.getYear(),
                vehicle.getSeatCount());
    }
}
