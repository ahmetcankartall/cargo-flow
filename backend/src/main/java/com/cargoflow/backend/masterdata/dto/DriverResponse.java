package com.cargoflow.backend.masterdata.dto;

import java.util.UUID;

import com.cargoflow.backend.masterdata.entity.Driver;

public record DriverResponse(UUID id, String firstName, String lastName) {

    public static DriverResponse from(Driver driver) {
        return new DriverResponse(driver.getId(), driver.getFirstName(), driver.getLastName());
    }
}
