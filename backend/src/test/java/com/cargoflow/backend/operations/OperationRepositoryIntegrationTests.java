package com.cargoflow.backend.operations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.entity.Location;
import com.cargoflow.backend.masterdata.entity.Subcontractor;
import com.cargoflow.backend.masterdata.entity.Vehicle;
import com.cargoflow.backend.masterdata.repository.CustomerRepository;
import com.cargoflow.backend.masterdata.repository.LocationRepository;
import com.cargoflow.backend.masterdata.repository.SubcontractorRepository;
import com.cargoflow.backend.masterdata.repository.VehicleRepository;
import com.cargoflow.backend.operations.entity.Operation;
import com.cargoflow.backend.operations.entity.Operation.OperationMode;
import com.cargoflow.backend.operations.repository.OperationRepository;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:cargoflow-operations;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;NON_KEYWORDS=YEAR"
})
class OperationRepositoryIntegrationTests {

    private static final LocalDate START_DATE = LocalDate.of(2026, 12, 10);
    private static final LocalDate END_DATE = LocalDate.of(2026, 12, 11);

    @Autowired
    private OperationRepository operationRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private SubcontractorRepository subcontractorRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    private Customer customer;
    private Location startLocation;
    private Location endLocation;
    private Subcontractor subcontractor;
    private Vehicle vehicle;

    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        customer = customerRepository.saveAndFlush(
                new Customer("Test customer " + suffix, null, null, null, null, null, null));
        startLocation = locationRepository.saveAndFlush(
                new Location("START-" + suffix, "Start location"));
        endLocation = locationRepository.saveAndFlush(
                new Location("END-" + suffix, "End location"));
        subcontractor = subcontractorRepository.saveAndFlush(
                new Subcontractor("Test subcontractor " + suffix));
        vehicle = vehicleRepository.saveAndFlush(
                new Vehicle("TEST-" + suffix, "Test vehicle"));
    }

    @Test
    void savesAndFindsVehicleOperationWithoutVehicleAssignment() {
        Operation saved = operationRepository.saveAndFlush(operation(
                OperationMode.vehicle,
                START_DATE,
                LocalTime.of(9, 0),
                END_DATE,
                LocalTime.of(10, 0)));

        Operation found = operationRepository.findByIdAndDeletedAtIsNull(saved.getId())
                .orElseThrow();

        assertNotNull(found.getId());
        assertEquals(customer.getId(), found.getCustomer().getId());
        assertNull(found.getVehicle());
        assertNull(found.getDriver());
        assertNull(found.getSubcontractor());
    }

    @Test
    void savesSubcontractorModeWithSubcontractorAndNoVehicleOrDriver() {
        Operation operation = operation(
                OperationMode.subcontractor,
                START_DATE,
                LocalTime.of(9, 0),
                END_DATE,
                LocalTime.of(10, 0));
        operation.setSubcontractor(subcontractor);

        Operation saved = operationRepository.saveAndFlush(operation);
        Operation found = operationRepository.findByIdAndDeletedAtIsNull(saved.getId())
                .orElseThrow();

        assertEquals(subcontractor.getId(), found.getSubcontractor().getId());
        assertNull(found.getVehicle());
        assertNull(found.getDriver());
    }

    @Test
    void allowsVehicleAssignmentInSubcontractorMode() {
        Operation operation = operation(
                OperationMode.subcontractor,
                START_DATE,
                LocalTime.of(9, 0),
                END_DATE,
                LocalTime.of(10, 0));
        operation.setSubcontractor(subcontractor);
        operation.setVehicle(vehicle);

        Operation saved = operationRepository.saveAndFlush(operation);

        assertEquals(vehicle.getId(), saved.getVehicle().getId());
        assertEquals(subcontractor.getId(), saved.getSubcontractor().getId());
    }

    @Test
    void rejectsEndDateBeforeStartDate() {
        Operation operation = operation(
                OperationMode.vehicle,
                START_DATE,
                LocalTime.of(9, 0),
                START_DATE.minusDays(1),
                LocalTime.of(10, 0));

        assertThrows(
                DataIntegrityViolationException.class,
                () -> operationRepository.saveAndFlush(operation));
    }

    @Test
    void softDeletedOperationIsExcludedFromActiveQueriesAndCount() {
        Operation operation = operation(
                OperationMode.vehicle,
                START_DATE,
                LocalTime.of(9, 0),
                END_DATE,
                LocalTime.of(10, 0));
        Operation saved = operationRepository.saveAndFlush(operation);
        assertEquals(1, operationRepository.countByDeletedAtIsNull());

        saved.setDeletedAt(Instant.now());
        operationRepository.saveAndFlush(saved);

        List<Operation> activeOperations =
                operationRepository.findByDeletedAtIsNullOrderByStartDateDescStartTimeDesc();
        assertEquals(List.of(), activeOperations);
        assertEquals(0, operationRepository.countByDeletedAtIsNull());
    }

    private Operation operation(
            OperationMode mode,
            LocalDate startDate,
            LocalTime startTime,
            LocalDate endDate,
            LocalTime endTime) {
        return new Operation(
                customer,
                "TRANSFER",
                "Test operation",
                startDate,
                startTime,
                startLocation,
                endDate,
                endTime,
                endLocation,
                mode);
    }
}
