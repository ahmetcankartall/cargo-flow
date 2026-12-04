package com.cargoflow.backend.operations.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OperationResponse(
        UUID id,
        UUID customerId,
        String customerName,
        String operationType,
        String operationName,
        String reference,
        String operationCode,
        String operationGroup,
        String date,
        String time,
        UUID startLocationId,
        String startLocation,
        String stop,
        UUID endLocationId,
        String endLocation,
        String endDate,
        String endTime,
        String mode,
        UUID vehicleId,
        String vehicleType,
        String vehiclePlate,
        UUID driverId,
        String driverName,
        UUID subcontractorId,
        String subcontractor,
        String subcontractorPrice,
        String subcontractorCurrency,
        String price,
        String priceCurrency,
        String paymentType,
        String description,
        String driverNote,
        String meetingPoint,
        String flightTime,
        String flightCode,
        String flightDirection,
        String flightTerminal,
        String greetingStaff,
        String guideName,
        String guidePhone,
        String commissionAccountName,
        String commissionPrice,
        String commissionCurrency,
        String status,
        int passengerCount,
        String mainPassenger,
        String extraServices,
        List<PassengerResponse> passengers,
        List<ExtraServiceResponse> extraServicesDetails,
        Instant createdAt,
        Instant updatedAt) {

    public record PassengerResponse(
            String firstName,
            String lastName,
            String phone,
            String gender,
            String nationality,
            String identityNumber,
            String voucherType,
            String passengerType,
            String description,
            String stationNo) {
    }

    public record ExtraServiceResponse(
            String serviceName,
            String price,
            String currency,
            String supplier,
            String costPrice,
            String costCurrency) {
    }
}
