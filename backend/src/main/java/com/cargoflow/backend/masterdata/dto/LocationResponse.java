package com.cargoflow.backend.masterdata.dto;

import java.math.BigDecimal;
import java.util.UUID;

import com.cargoflow.backend.masterdata.entity.Location;

public record LocationResponse(
        UUID id,
        String code,
        String name,
        String city,
        String district,
        String address,
        String type,
        BigDecimal latitude,
        BigDecimal longitude) {

    public static LocationResponse from(Location location) {
        return new LocationResponse(
                location.getId(),
                location.getCode(),
                location.getName(),
                location.getCity(),
                location.getDistrict(),
                location.getAddress(),
                location.getType(),
                location.getLatitude(),
                location.getLongitude());
    }
}
