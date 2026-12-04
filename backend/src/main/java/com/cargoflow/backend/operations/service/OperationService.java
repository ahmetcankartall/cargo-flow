package com.cargoflow.backend.operations.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.IntStream;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.entity.Driver;
import com.cargoflow.backend.masterdata.entity.Location;
import com.cargoflow.backend.masterdata.entity.Subcontractor;
import com.cargoflow.backend.masterdata.entity.Vehicle;
import com.cargoflow.backend.masterdata.repository.CustomerRepository;
import com.cargoflow.backend.masterdata.repository.DriverRepository;
import com.cargoflow.backend.masterdata.repository.LocationRepository;
import com.cargoflow.backend.masterdata.repository.SubcontractorRepository;
import com.cargoflow.backend.masterdata.repository.VehicleRepository;
import com.cargoflow.backend.operations.dto.OperationLookupResponse;
import com.cargoflow.backend.operations.dto.OperationRequest;
import com.cargoflow.backend.operations.dto.OperationRequest.ExtraServiceRequest;
import com.cargoflow.backend.operations.dto.OperationRequest.PassengerRequest;
import com.cargoflow.backend.operations.dto.OperationResponse;
import com.cargoflow.backend.operations.dto.OperationResponse.ExtraServiceResponse;
import com.cargoflow.backend.operations.dto.OperationResponse.PassengerResponse;
import com.cargoflow.backend.operations.entity.Operation;
import com.cargoflow.backend.operations.entity.Operation.Currency;
import com.cargoflow.backend.operations.entity.Operation.FlightDirection;
import com.cargoflow.backend.operations.entity.Operation.OperationMode;
import com.cargoflow.backend.operations.entity.Operation.OperationPaymentType;
import com.cargoflow.backend.operations.entity.Operation.OperationStatus;
import com.cargoflow.backend.operations.entity.OperationExtraService;
import com.cargoflow.backend.operations.entity.OperationPassenger;
import com.cargoflow.backend.operations.repository.OperationExtraServiceRepository;
import com.cargoflow.backend.operations.repository.OperationPassengerRepository;
import com.cargoflow.backend.operations.repository.OperationRepository;

import tools.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;

@Service
@Transactional
public class OperationService {

    private final OperationRepository operationRepository;
    private final OperationPassengerRepository passengerRepository;
    private final OperationExtraServiceRepository extraServiceRepository;
    private final CustomerRepository customerRepository;
    private final VehicleRepository vehicleRepository;
    private final DriverRepository driverRepository;
    private final SubcontractorRepository subcontractorRepository;
    private final LocationRepository locationRepository;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public OperationService(
            OperationRepository operationRepository,
            OperationPassengerRepository passengerRepository,
            OperationExtraServiceRepository extraServiceRepository,
            CustomerRepository customerRepository,
            VehicleRepository vehicleRepository,
            DriverRepository driverRepository,
            SubcontractorRepository subcontractorRepository,
            LocationRepository locationRepository,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.operationRepository = operationRepository;
        this.passengerRepository = passengerRepository;
        this.extraServiceRepository = extraServiceRepository;
        this.customerRepository = customerRepository;
        this.vehicleRepository = vehicleRepository;
        this.driverRepository = driverRepository;
        this.subcontractorRepository = subcontractorRepository;
        this.locationRepository = locationRepository;
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<OperationResponse> findAll() {
        return operationRepository.findByDeletedAtIsNullOrderByStartDateDescStartTimeDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OperationResponse findById(UUID id) {
        return toResponse(findActiveOperation(id));
    }

    public OperationResponse create(OperationRequest request) {
        validateSchedule(request);
        OperationMode mode = parseMode(request.mode());
        ResolvedReferences references = resolveReferences(request, mode);

        Operation operation = new Operation(
                references.customer(),
                request.operationType().trim(),
                request.operationName().trim(),
                request.startDate(),
                request.startTime(),
                references.startLocation(),
                request.endDate(),
                request.endTime(),
                references.endLocation(),
                mode);
        applyOptionalFields(operation, request, references);

        Operation saved = operationRepository.save(operation);
        replaceChildren(saved, request);
        return toResponse(saved);
    }

    public OperationResponse update(UUID id, OperationRequest request) {
        Operation existingOperation = findActiveOperation(id);
        validateSchedule(request);
        OperationMode mode = parseMode(request.mode());
        ResolvedReferences references = resolveReferences(request, mode);
        OperationStatus status = request.status() == null || request.status().isBlank()
                ? existingOperation.getStatus()
                : parseStatus(request.status());

        entityManager.flush();
        int updated = entityManager.createQuery("""
                update Operation o set
                    o.customer = :customer,
                    o.operationType = :operationType,
                    o.operationName = :operationName,
                    o.reference = :reference,
                    o.operationCode = :operationCode,
                    o.operationGroup = :operationGroup,
                    o.startDate = :startDate,
                    o.startTime = :startTime,
                    o.startLocation = :startLocation,
                    o.stop = :stop,
                    o.endDate = :endDate,
                    o.endTime = :endTime,
                    o.endLocation = :endLocation,
                    o.mode = :mode,
                    o.vehicle = :vehicle,
                    o.driver = :driver,
                    o.subcontractor = :subcontractor,
                    o.subcontractorPrice = :subcontractorPrice,
                    o.subcontractorCurrency = :subcontractorCurrency,
                    o.price = :price,
                    o.priceCurrency = :priceCurrency,
                    o.paymentType = :paymentType,
                    o.status = :status,
                    o.commissionAccountName = :commissionAccountName,
                    o.commissionPrice = :commissionPrice,
                    o.commissionCurrency = :commissionCurrency,
                    o.description = :description,
                    o.driverNote = :driverNote,
                    o.meetingPoint = :meetingPoint,
                    o.flightTime = :flightTime,
                    o.flightCode = :flightCode,
                    o.flightDirection = :flightDirection,
                    o.flightTerminal = :flightTerminal,
                    o.greetingStaff = :greetingStaff,
                    o.guideName = :guideName,
                    o.guidePhone = :guidePhone,
                    o.updatedAt = :updatedAt
                where o.id = :id and o.deletedAt is null
                """)
                .setParameter("customer", references.customer())
                .setParameter("operationType", request.operationType().trim())
                .setParameter("operationName", request.operationName().trim())
                .setParameter("reference", blankToNull(request.reference()))
                .setParameter("operationCode", blankToNull(request.operationCode()))
                .setParameter("operationGroup", blankToNull(request.operationGroup()))
                .setParameter("startDate", request.startDate())
                .setParameter("startTime", request.startTime())
                .setParameter("startLocation", references.startLocation())
                .setParameter("stop", blankToNull(request.stop()))
                .setParameter("endDate", request.endDate())
                .setParameter("endTime", request.endTime())
                .setParameter("endLocation", references.endLocation())
                .setParameter("mode", mode)
                .setParameter("vehicle", references.vehicle())
                .setParameter("driver", references.driver())
                .setParameter("subcontractor", references.subcontractor())
                .setParameter("subcontractorPrice", request.subcontractorPrice())
                .setParameter("subcontractorCurrency", parseCurrency(request.subcontractorCurrency()))
                .setParameter("price", request.price())
                .setParameter("priceCurrency", parseCurrency(request.priceCurrency(), Currency.TRY))
                .setParameter("paymentType", parsePaymentType(request.paymentType()))
                .setParameter("status", status)
                .setParameter("commissionAccountName", blankToNull(request.commissionAccountName()))
                .setParameter("commissionPrice", request.commissionPrice())
                .setParameter("commissionCurrency", parseCurrency(request.commissionCurrency()))
                .setParameter("description", blankToNull(request.description()))
                .setParameter("driverNote", blankToNull(request.driverNote()))
                .setParameter("meetingPoint", blankToNull(request.meetingPoint()))
                .setParameter("flightTime", request.flightTime())
                .setParameter("flightCode", blankToNull(request.flightCode()))
                .setParameter("flightDirection", parseFlightDirection(request.flightDirection()))
                .setParameter("flightTerminal", blankToNull(request.flightTerminal()))
                .setParameter("greetingStaff", blankToNull(request.greetingStaff()))
                .setParameter("guideName", blankToNull(request.guideName()))
                .setParameter("guidePhone", blankToNull(request.guidePhone()))
                .setParameter("updatedAt", Instant.now())
                .setParameter("id", id)
                .executeUpdate();

        if (updated == 0) {
            throw notFound();
        }

        entityManager.clear();
        Operation operation = findActiveOperation(id);
        replaceChildren(operation, request);
        return toResponse(operation);
    }

    public void delete(UUID id) {
        Operation operation = findActiveOperation(id);
        operation.setDeletedAt(Instant.now());
        operationRepository.save(operation);
    }

    @Transactional(readOnly = true)
    public OperationLookupResponse lookups() {
        return new OperationLookupResponse(
                customerRepository.findAllByArchivedAtIsNullOrderByNameAsc().stream()
                        .map(customer -> new OperationLookupResponse.CustomerOption(
                                customer.getId(), customer.getName()))
                        .toList(),
                vehicleRepository.findAllByArchivedAtIsNullOrderByPlateAsc().stream()
                        .map(vehicle -> new OperationLookupResponse.VehicleOption(
                                vehicle.getId(),
                                vehicle.getPlate(),
                                vehicle.getVehicleType(),
                                vehicle.getGroupName(),
                                vehicle.getBrand(),
                                vehicle.getModel(),
                                vehicle.getYear(),
                                vehicle.getSeatCount()))
                        .toList(),
                driverRepository.findAllByArchivedAtIsNullOrderByLastNameAscFirstNameAsc().stream()
                        .map(driver -> new OperationLookupResponse.DriverOption(
                                driver.getId(),
                                driver.getFirstName(),
                                driver.getLastName()))
                        .toList(),
                subcontractorRepository.findAllByArchivedAtIsNullOrderByNameAsc().stream()
                        .map(subcontractor -> new OperationLookupResponse.SubcontractorOption(
                                subcontractor.getId(), subcontractor.getName()))
                        .toList(),
                locationRepository.findAllByArchivedAtIsNullOrderByNameAsc().stream()
                        .map(location -> new OperationLookupResponse.LocationOption(
                                location.getId(),
                                location.getCode(),
                                location.getName(),
                                location.getCity(),
                                location.getDistrict(),
                                location.getAddress(),
                                location.getType(),
                                location.getLatitude(),
                                location.getLongitude()))
                        .toList());
    }

    private void applyOptionalFields(
            Operation operation,
            OperationRequest request,
            ResolvedReferences references) {
        operation.setReference(blankToNull(request.reference()));
        operation.setOperationCode(blankToNull(request.operationCode()));
        operation.setOperationGroup(blankToNull(request.operationGroup()));
        operation.setStop(blankToNull(request.stop()));
        operation.setVehicle(references.vehicle());
        operation.setDriver(references.driver());
        operation.setSubcontractor(references.subcontractor());
        operation.setSubcontractorPrice(request.subcontractorPrice());
        operation.setSubcontractorCurrency(parseCurrency(request.subcontractorCurrency()));
        operation.setPrice(request.price());
        operation.setPriceCurrency(parseCurrency(request.priceCurrency(), Currency.TRY));
        operation.setPaymentType(parsePaymentType(request.paymentType()));
        operation.setStatus(parseStatus(request.status()));
        operation.setCommissionAccountName(blankToNull(request.commissionAccountName()));
        operation.setCommissionPrice(request.commissionPrice());
        operation.setCommissionCurrency(parseCurrency(request.commissionCurrency()));
        operation.setDescription(blankToNull(request.description()));
        operation.setDriverNote(blankToNull(request.driverNote()));
        operation.setMeetingPoint(blankToNull(request.meetingPoint()));
        operation.setFlightTime(request.flightTime());
        operation.setFlightCode(blankToNull(request.flightCode()));
        operation.setFlightDirection(parseFlightDirection(request.flightDirection()));
        operation.setFlightTerminal(blankToNull(request.flightTerminal()));
        operation.setGreetingStaff(blankToNull(request.greetingStaff()));
        operation.setGuideName(blankToNull(request.guideName()));
        operation.setGuidePhone(blankToNull(request.guidePhone()));
    }

    private void replaceChildren(Operation operation, OperationRequest request) {
        passengerRepository.deleteAll(passengerRepository.findByOperationIdOrderBySortOrderAsc(
                operation.getId()));
        extraServiceRepository.deleteAll(
                extraServiceRepository.findByOperationIdOrderBySortOrderAsc(operation.getId()));
        entityManager.flush();

        List<OperationPassenger> passengers = IntStream.range(0, request.passengers().size())
                .mapToObj(index -> toPassenger(
                        operation,
                        index,
                        request.passengers().get(index)))
                .toList();
        List<OperationExtraService> extraServices = IntStream.range(0, request.extraServices().size())
                .mapToObj(index -> toExtraService(
                        operation,
                        index,
                        request.extraServices().get(index)))
                .toList();

        passengerRepository.saveAll(passengers);
        extraServiceRepository.saveAll(extraServices);
    }

    private OperationPassenger toPassenger(
            Operation operation,
            int sortOrder,
            PassengerRequest request) {
        OperationPassenger passenger = new OperationPassenger(
                operation,
                sortOrder,
                request.firstName().trim(),
                request.lastName().trim());
        passenger.setPhone(blankToNull(request.phone()));
        passenger.setGender(blankToNull(request.gender()));
        passenger.setNationality(blankToNull(request.nationality()));
        passenger.setIdentityNumber(blankToNull(request.identityNumber()));
        passenger.setVoucherType(blankToNull(request.voucherType()));
        passenger.setPassengerType(blankToNull(request.passengerType()));
        passenger.setDescription(blankToNull(request.description()));
        passenger.setStationNo(blankToNull(request.stationNo()));
        return passenger;
    }

    private OperationExtraService toExtraService(
            Operation operation,
            int sortOrder,
            ExtraServiceRequest request) {
        return new OperationExtraService(
                operation,
                sortOrder,
                request.serviceName().trim(),
                request.price(),
                normalizedCurrency(request.currency()),
                blankToNull(request.supplier()),
                request.costPrice(),
                normalizedCurrency(request.costCurrency()));
    }

    private OperationResponse toResponse(Operation operation) {
        List<PassengerResponse> passengers =
                passengerRepository.findByOperationIdOrderBySortOrderAsc(operation.getId()).stream()
                        .map(passenger -> new PassengerResponse(
                                passenger.getFirstName(),
                                passenger.getLastName(),
                                passenger.getPhone(),
                                passenger.getGender(),
                                passenger.getNationality(),
                                passenger.getIdentityNumber(),
                                passenger.getVoucherType(),
                                passenger.getPassengerType(),
                                passenger.getDescription(),
                                passenger.getStationNo()))
                        .toList();
        List<ExtraServiceResponse> extraServices =
                extraServiceRepository.findByOperationIdOrderBySortOrderAsc(operation.getId()).stream()
                        .map(service -> new ExtraServiceResponse(
                                service.getServiceName(),
                                decimalToString(service.getPrice()),
                                service.getCurrency(),
                                service.getSupplier(),
                                decimalToString(service.getCostPrice()),
                                service.getCostCurrency()))
                        .toList();

        String mainPassenger = passengers.isEmpty()
                ? ""
                : passengers.get(0).firstName() + " " + passengers.get(0).lastName();

        return new OperationResponse(
                operation.getId(),
                operation.getCustomer().getId(),
                operation.getCustomer().getName(),
                operation.getOperationType(),
                operation.getOperationName(),
                operation.getReference(),
                operation.getOperationCode(),
                operation.getOperationGroup(),
                operation.getStartDate().toString(),
                operation.getStartTime().toString(),
                operation.getStartLocation().getId(),
                operation.getStartLocation().getName(),
                operation.getStop(),
                operation.getEndLocation().getId(),
                operation.getEndLocation().getName(),
                operation.getEndDate().toString(),
                operation.getEndTime().toString(),
                operation.getMode().name(),
                operation.getVehicle() == null ? null : operation.getVehicle().getId(),
                operation.getVehicle() == null ? null : operation.getVehicle().getVehicleType(),
                operation.getVehicle() == null ? null : operation.getVehicle().getPlate(),
                operation.getDriver() == null ? null : operation.getDriver().getId(),
                operation.getDriver() == null
                        ? null
                        : operation.getDriver().getFirstName() + " " + operation.getDriver().getLastName(),
                operation.getSubcontractor() == null ? null : operation.getSubcontractor().getId(),
                operation.getSubcontractor() == null ? null : operation.getSubcontractor().getName(),
                decimalToString(operation.getSubcontractorPrice()),
                enumToString(operation.getSubcontractorCurrency()),
                decimalToString(operation.getPrice()),
                operation.getPriceCurrency().name(),
                paymentTypeToDisplay(operation.getPaymentType()),
                operation.getDescription(),
                operation.getDriverNote(),
                operation.getMeetingPoint(),
                operation.getFlightTime() == null ? null : operation.getFlightTime().toString(),
                operation.getFlightCode(),
                operation.getFlightDirection() == null ? null : operation.getFlightDirection().name(),
                operation.getFlightTerminal(),
                operation.getGreetingStaff(),
                operation.getGuideName(),
                operation.getGuidePhone(),
                operation.getCommissionAccountName(),
                decimalToString(operation.getCommissionPrice()),
                enumToString(operation.getCommissionCurrency()),
                operation.getStatus().name(),
                passengers.size(),
                mainPassenger,
                objectMapper.writeValueAsString(extraServices),
                passengers,
                extraServices,
                operation.getCreatedAt(),
                operation.getUpdatedAt());
    }

    private ResolvedReferences resolveReferences(OperationRequest request, OperationMode mode) {
        Customer customer = customerRepository.findByIdAndArchivedAtIsNull(request.customerId())
                .orElseThrow(() -> badRequest("Customer does not exist"));
        Location startLocation = locationRepository
                .findByIdAndArchivedAtIsNull(request.startLocationId())
                .orElseThrow(() -> badRequest("Start location does not exist"));
        Location endLocation = locationRepository
                .findByIdAndArchivedAtIsNull(request.endLocationId())
                .orElseThrow(() -> badRequest("End location does not exist"));
        Vehicle vehicle = findOptional(request.vehicleId(), vehicleRepository::findByIdAndArchivedAtIsNull,
                "Vehicle does not exist");
        Driver driver = findOptional(request.driverId(), driverRepository::findByIdAndArchivedAtIsNull,
                "Driver does not exist");

        if (mode == OperationMode.subcontractor && request.subcontractorId() == null) {
            throw badRequest("Subcontractor is required in subcontractor mode");
        }
        if (mode == OperationMode.vehicle && request.subcontractorId() != null) {
            throw badRequest("Subcontractor cannot be assigned in vehicle mode");
        }

        Subcontractor subcontractor = findOptional(
                request.subcontractorId(),
                subcontractorRepository::findByIdAndArchivedAtIsNull,
                "Subcontractor does not exist");

        return new ResolvedReferences(customer, startLocation, endLocation, vehicle, driver, subcontractor);
    }

    private <T> T findOptional(
            UUID id,
            java.util.function.Function<UUID, java.util.Optional<T>> finder,
            String errorMessage) {
        if (id == null) {
            return null;
        }
        return finder.apply(id).orElseThrow(() -> badRequest(errorMessage));
    }

    private void validateSchedule(OperationRequest request) {
        if (request.endDate().isBefore(request.startDate())
                || (request.endDate().equals(request.startDate())
                        && request.endTime().isBefore(request.startTime()))) {
            throw badRequest("End date and time cannot be before start date and time");
        }
    }

    private Operation findActiveOperation(UUID id) {
        return operationRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(this::notFound);
    }

    private OperationMode parseMode(String value) {
        try {
            return OperationMode.valueOf(value.trim().toLowerCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw badRequest("Mode must be vehicle or subcontractor");
        }
    }

    private OperationStatus parseStatus(String value) {
        if (value == null || value.isBlank()) {
            return OperationStatus.PLANNED;
        }
        try {
            return OperationStatus.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw badRequest("Unsupported operation status");
        }
    }

    private OperationPaymentType parsePaymentType(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return switch (value.trim().toLowerCase(Locale.ROOT)) {
            case "current", "cari" -> OperationPaymentType.CURRENT;
            case "cash", "peşin", "pesin" -> OperationPaymentType.CASH;
            default -> throw badRequest("Unsupported payment type");
        };
    }

    private FlightDirection parseFlightDirection(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return FlightDirection.valueOf(value.trim().toLowerCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw badRequest("Flight direction must be arrival or departure");
        }
    }

    private Currency parseCurrency(String value) {
        return parseCurrency(value, null);
    }

    private Currency parseCurrency(String value, Currency defaultValue) {
        if (value == null || value.isBlank()) {
            return defaultValue;
        }
        try {
            return Currency.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw badRequest("Currency must be TRY, USD, or EUR");
        }
    }

    private String normalizedCurrency(String value) {
        Currency currency = parseCurrency(value);
        return currency == null ? null : currency.name();
    }

    private String paymentTypeToDisplay(OperationPaymentType paymentType) {
        if (paymentType == null) {
            return null;
        }
        return paymentType == OperationPaymentType.CURRENT ? "Cari" : "Peşin";
    }

    private String decimalToString(BigDecimal value) {
        return value == null ? null : value.toPlainString();
    }

    private String enumToString(Enum<?> value) {
        return value == null ? null : value.name();
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private ResponseStatusException badRequest(String reason) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, reason);
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Operation not found");
    }

    private record ResolvedReferences(
            Customer customer,
            Location startLocation,
            Location endLocation,
            Vehicle vehicle,
            Driver driver,
            Subcontractor subcontractor) {
    }
}
