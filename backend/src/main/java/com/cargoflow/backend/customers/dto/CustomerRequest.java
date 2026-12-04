package com.cargoflow.backend.customers.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
        @NotBlank @Size(max = 200) String name,
        @Size(max = 50) String code,
        @Size(max = 40) String phone,
        @Size(max = 254) String email,
        @Size(max = 50) String taxNumber,
        String address,
        String notes) {
}
