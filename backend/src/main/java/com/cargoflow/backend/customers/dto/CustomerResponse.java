package com.cargoflow.backend.customers.dto;

import java.time.Instant;
import java.util.UUID;

import com.cargoflow.backend.masterdata.entity.Customer;

public record CustomerResponse(
        UUID id,
        String name,
        String code,
        String phone,
        String email,
        String taxNumber,
        String address,
        String notes,
        Instant createdAt,
        Instant updatedAt) {

    public static CustomerResponse from(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getName(),
                customer.getCode(),
                customer.getPhone(),
                customer.getEmail(),
                customer.getTaxNumber(),
                customer.getAddress(),
                customer.getNotes(),
                customer.getCreatedAt(),
                customer.getUpdatedAt());
    }
}
