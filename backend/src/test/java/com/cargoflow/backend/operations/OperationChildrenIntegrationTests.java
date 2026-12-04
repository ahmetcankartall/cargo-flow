package com.cargoflow.backend.operations;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.entity.Location;
import com.cargoflow.backend.masterdata.repository.CustomerRepository;
import com.cargoflow.backend.masterdata.repository.LocationRepository;
import com.cargoflow.backend.operations.entity.Operation;
import com.cargoflow.backend.operations.entity.Operation.OperationMode;
import com.cargoflow.backend.operations.entity.OperationExtraService;
import com.cargoflow.backend.operations.entity.OperationPassenger;
import com.cargoflow.backend.operations.repository.OperationExtraServiceRepository;
import com.cargoflow.backend.operations.repository.OperationPassengerRepository;
import com.cargoflow.backend.operations.repository.OperationRepository;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:cargoflow-operation-children;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;NON_KEYWORDS=YEAR"
})
class OperationChildrenIntegrationTests {

    @Autowired
    private OperationRepository operationRepository;

    @Autowired
    private OperationPassengerRepository passengerRepository;

    @Autowired
    private OperationExtraServiceRepository extraServiceRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private EntityManager entityManager;

    private Operation operation;

    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        Customer customer = customerRepository.saveAndFlush(
                new Customer("Child test customer " + suffix, null, null, null, null, null, null));
        Location location = locationRepository.saveAndFlush(
                new Location("CHILD-" + suffix, "Child test location"));
        operation = operationRepository.saveAndFlush(new Operation(
                customer,
                "TRANSFER",
                "Child test operation",
                LocalDate.of(2026, 12, 10),
                LocalTime.of(9, 0),
                location,
                LocalDate.of(2026, 12, 10),
                LocalTime.of(10, 0),
                location,
                OperationMode.vehicle));
    }

    @Test
    void savesPassengersAndExtraServicesInSortOrder() {
        passengerRepository.saveAllAndFlush(List.of(
                new OperationPassenger(operation, 2, "Second", "Passenger"),
                new OperationPassenger(operation, 1, "First", "Passenger")));
        extraServiceRepository.saveAllAndFlush(List.of(
                new OperationExtraService(operation, 2, "Second service", null, null, null, null, null),
                new OperationExtraService(operation, 1, "First service", null, null, null, null, null)));

        assertEquals(
                List.of(1, 2),
                passengerRepository.findByOperationIdOrderBySortOrderAsc(operation.getId())
                        .stream()
                        .map(OperationPassenger::getSortOrder)
                        .toList());
        assertEquals(
                List.of("First service", "Second service"),
                extraServiceRepository.findByOperationIdOrderBySortOrderAsc(operation.getId())
                        .stream()
                        .map(OperationExtraService::getServiceName)
                        .toList());
    }

    @Test
    void deletingOperationCascadesToPassengerAndExtraServiceRows() {
        passengerRepository.saveAndFlush(
                new OperationPassenger(operation, 1, "Test", "Passenger"));
        extraServiceRepository.saveAndFlush(
                new OperationExtraService(operation, 1, "Test service", null, null, null, null, null));

        operationRepository.deleteById(operation.getId());
        entityManager.flush();

        assertEquals(0, passengerRepository.countByOperationId(operation.getId()));
        assertEquals(0, extraServiceRepository.countByOperationId(operation.getId()));
    }
}
