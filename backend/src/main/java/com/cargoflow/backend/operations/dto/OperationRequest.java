package com.cargoflow.backend.operations.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record OperationRequest(
        @NotNull UUID customerId,
        @NotBlank @Size(max = 100) String operationType,
        @NotBlank @Size(max = 200) String operationName,
        @Size(max = 100) String reference,
        @Size(max = 100) String operationCode,
        @Size(max = 100) String operationGroup,
        @NotNull LocalDate startDate,
        @NotNull LocalTime startTime,
        @NotNull UUID startLocationId,
        String stop,
        @NotNull LocalDate endDate,
        @NotNull LocalTime endTime,
        @NotNull UUID endLocationId,
        @NotBlank String mode,
        UUID vehicleId,
        UUID driverId,
        UUID subcontractorId,
        @DecimalMin("0.00") @Digits(integer = 12, fraction = 2) BigDecimal subcontractorPrice,
        @Size(max = 3) String subcontractorCurrency,
        @DecimalMin("0.00") @Digits(integer = 12, fraction = 2) BigDecimal price,
        @Size(max = 3) String priceCurrency,
        @Size(max = 30) String paymentType,
        String description,
        String driverNote,
        String meetingPoint,
        LocalTime flightTime,
        @Size(max = 30) String flightCode,
        @Size(max = 20) String flightDirection,
        @Size(max = 50) String flightTerminal,
        @Size(max = 200) String greetingStaff,
        @Size(max = 200) String guideName,
        @Size(max = 40) String guidePhone,
        @Size(max = 200) String commissionAccountName,
        @DecimalMin("0.00") @Digits(integer = 12, fraction = 2) BigDecimal commissionPrice,
        @Size(max = 3) String commissionCurrency,
        @Size(max = 30) String status,
        List<@NotNull @Valid PassengerRequest> passengers,
        List<@NotNull @Valid ExtraServiceRequest> extraServices) {

    public OperationRequest {
        passengers = passengers == null
                ? List.of()
                : Collections.unmodifiableList(new ArrayList<>(passengers));
        extraServices = extraServices == null
                ? List.of()
                : Collections.unmodifiableList(new ArrayList<>(extraServices));
    }

    public record PassengerRequest(
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank @Size(max = 100) String lastName,
            @Size(max = 40) String phone,
            @Size(max = 20) String gender,
            @Size(max = 100) String nationality,
            @Size(max = 100) String identityNumber,
            @Size(max = 30) String voucherType,
            @Size(max = 30) String passengerType,
            String description,
            @Size(max = 50) String stationNo) {
    }

    public record ExtraServiceRequest(
            @NotBlank @Size(max = 200) String serviceName,
            @DecimalMin("0.00") @Digits(integer = 12, fraction = 2) BigDecimal price,
            @Size(max = 3) String currency,
            @Size(max = 200) String supplier,
            @DecimalMin("0.00") @Digits(integer = 12, fraction = 2) BigDecimal costPrice,
            @Size(max = 3) String costCurrency) {
    }
}
