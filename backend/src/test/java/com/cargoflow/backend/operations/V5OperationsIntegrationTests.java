package com.cargoflow.backend.operations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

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
import com.cargoflow.backend.operations.entity.Operation;
import com.cargoflow.backend.operations.entity.Operation.OperationInvoiceStatus;
import com.cargoflow.backend.operations.entity.Operation.OperationMode;
import com.cargoflow.backend.operations.repository.OperationRepository;
import com.cargoflow.backend.pricelists.entity.PriceList;
import com.cargoflow.backend.pricelists.entity.PriceList.PriceListStatus;
import com.cargoflow.backend.pricelists.entity.PriceList.PriceListType;
import com.cargoflow.backend.pricelists.repository.PriceListRepository;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:cargoflow-v5-operations;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;NON_KEYWORDS=YEAR"
})
class V5OperationsIntegrationTests {

    @Autowired
    private OperationRepository operationRepository;

    @Autowired
    private PriceListRepository priceListRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private SubcontractorRepository subcontractorRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private EntityManager entityManager;

    private Customer customer;
    private Location location;
    private Subcontractor subcontractor;
    private Vehicle vehicle;
    private Driver driver;

    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        customer = customerRepository.saveAndFlush(
                new Customer("V5 customer " + suffix, null, null, null, null, null, null));
        location = locationRepository.saveAndFlush(
                new Location("V5-" + suffix, "V5 location"));
        subcontractor = subcontractorRepository.saveAndFlush(
                new Subcontractor("V5 subcontractor " + suffix));
        vehicle = vehicleRepository.saveAndFlush(
                new Vehicle("V5-" + suffix, "Test vehicle"));

        UUID driverId = UUID.randomUUID();
        jdbcTemplate.update(
                """
                INSERT INTO drivers (id, first_name, last_name, created_at, updated_at)
                VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                """,
                driverId,
                "V5",
                "Driver");
        driver = driverRepository.findById(driverId).orElseThrow();
    }

    @Test
    void invoiceStatusDefaultsToNotInvoiced() {
        Operation operation = operation(OperationMode.vehicle);

        Operation saved = operationRepository.saveAndFlush(operation);

        assertEquals(OperationInvoiceStatus.NOT_INVOICED, saved.getInvoiceStatus());
    }

    @Test
    void deletingAppliedPriceListSetsOperationReferenceToNull() {
        PriceList priceList = priceListRepository.saveAndFlush(new PriceList(
                PriceListStatus.ACTIVE,
                PriceListType.CUSTOMER,
                "V5 customer pricing",
                customer,
                null,
                LocalDate.of(2026, 12, 1),
                LocalDate.of(2026, 12, 31),
                null));
        Operation operation = operation(OperationMode.vehicle);
        operation.setAppliedPriceList(priceList);
        Operation saved = operationRepository.saveAndFlush(operation);

        entityManager.clear();
        priceListRepository.deleteById(priceList.getId());
        entityManager.flush();
        entityManager.clear();

        Operation reloaded = operationRepository.findByIdAndDeletedAtIsNull(saved.getId())
                .orElseThrow();
        assertNull(reloaded.getAppliedPriceList());
    }

    @Test
    void subcontractorModeAllowsRegisteredVehicleAndDriver() {
        Operation operation = operation(OperationMode.subcontractor);
        operation.setSubcontractor(subcontractor);
        operation.setVehicle(vehicle);
        operation.setDriver(driver);

        Operation saved = operationRepository.saveAndFlush(operation);
        Operation reloaded = operationRepository.findByIdAndDeletedAtIsNull(saved.getId())
                .orElseThrow();

        assertEquals(subcontractor.getId(), reloaded.getSubcontractor().getId());
        assertEquals(vehicle.getId(), reloaded.getVehicle().getId());
        assertEquals(driver.getId(), reloaded.getDriver().getId());
    }

    private Operation operation(OperationMode mode) {
        return new Operation(
                customer,
                "TRANSFER",
                "V5 operation",
                LocalDate.of(2026, 12, 10),
                LocalTime.of(9, 0),
                location,
                LocalDate.of(2026, 12, 10),
                LocalTime.of(10, 0),
                location,
                mode);
    }
}
