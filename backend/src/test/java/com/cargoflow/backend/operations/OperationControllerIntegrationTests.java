package com.cargoflow.backend.operations;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.entity.Location;
import com.cargoflow.backend.masterdata.entity.Subcontractor;
import com.cargoflow.backend.masterdata.entity.Vehicle;
import com.cargoflow.backend.masterdata.repository.CustomerRepository;
import com.cargoflow.backend.masterdata.repository.LocationRepository;
import com.cargoflow.backend.masterdata.repository.SubcontractorRepository;
import com.cargoflow.backend.masterdata.repository.VehicleRepository;
import com.cargoflow.backend.operations.dto.OperationRequest;
import com.cargoflow.backend.operations.dto.OperationRequest.ExtraServiceRequest;
import com.cargoflow.backend.operations.dto.OperationRequest.PassengerRequest;

import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:cargoflow-operation-api;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;NON_KEYWORDS=YEAR"
})
@Transactional
class OperationControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private SubcontractorRepository subcontractorRepository;

    private Customer customer;
    private Location startLocation;
    private Location endLocation;
    private Vehicle vehicle;
    private Subcontractor subcontractor;
    private UUID driverId;

    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        customer = customerRepository.save(new Customer(
                "API customer " + suffix, null, null, null, null, null, null));
        startLocation = locationRepository.save(new Location("API-START-" + suffix, "Airport " + suffix));
        endLocation = locationRepository.save(new Location("API-END-" + suffix, "Hotel " + suffix));
        vehicle = vehicleRepository.save(new Vehicle("API-" + suffix, "Minivan"));
        subcontractor = subcontractorRepository.save(new Subcontractor("API subcontractor " + suffix));

        driverId = UUID.randomUUID();
        jdbcTemplate.update(
                """
                INSERT INTO drivers (id, first_name, last_name, created_at, updated_at)
                VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                """,
                driverId,
                "API",
                "Driver");
    }

    @Test
    void createsOperationWithPassengersAndExtraServices() throws Exception {
        OperationRequest request = request(
                "Airport transfer",
                LocalDate.of(2026, 12, 10),
                LocalTime.of(9, 0),
                LocalDate.of(2026, 12, 10),
                LocalTime.of(10, 0),
                "vehicle",
                null,
                List.of(
                        passenger("Ada", "Yilmaz"),
                        passenger("Mert", "Kaya")),
                List.of(extraService("Child seat")));

        MvcResult result = mockMvc.perform(post("/api/operations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.customerName").value(customer.getName()))
                .andExpect(jsonPath("$.data.startLocation").value(startLocation.getName()))
                .andExpect(jsonPath("$.data.vehiclePlate").value(vehicle.getPlate()))
                .andExpect(jsonPath("$.data.passengerCount").value(2))
                .andExpect(jsonPath("$.data.mainPassenger").value("Ada Yilmaz"))
                .andExpect(jsonPath("$.data.passengers[1].firstName").value("Mert"))
                .andExpect(jsonPath("$.data.extraServicesDetails[0].serviceName").value("Child seat"))
                .andReturn();

        String id = objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data")
                .path("id")
                .asText();
        mockMvc.perform(get("/api/operations/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(id))
                .andExpect(jsonPath("$.data.extraServices").isString());
    }

    @Test
    void rejectsEndBeforeStartWithBadRequest() throws Exception {
        OperationRequest request = request(
                "Invalid schedule",
                LocalDate.of(2026, 12, 10),
                LocalTime.of(9, 0),
                LocalDate.of(2026, 12, 9),
                LocalTime.of(10, 0),
                "vehicle",
                null,
                List.of(),
                List.of());

        mockMvc.perform(post("/api/operations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void rejectsSubcontractorModeWithoutSubcontractor() throws Exception {
        OperationRequest request = request(
                "Missing subcontractor",
                LocalDate.of(2026, 12, 10),
                LocalTime.of(9, 0),
                LocalDate.of(2026, 12, 10),
                LocalTime.of(10, 0),
                "subcontractor",
                null,
                List.of(),
                List.of());

        mockMvc.perform(post("/api/operations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.message")
                        .value(org.hamcrest.Matchers.containsString("Subcontractor is required")));
    }

    @Test
    void returnsActiveMasterDataInLookups() throws Exception {
        mockMvc.perform(get("/api/operations/lookups"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.customers[*].id").value(hasItem(customer.getId().toString())))
                .andExpect(jsonPath("$.data.vehicles[*].id").value(hasItem(vehicle.getId().toString())))
                .andExpect(jsonPath("$.data.drivers[*].id").value(hasItem(driverId.toString())))
                .andExpect(jsonPath("$.data.subcontractors[*].id")
                        .value(hasItem(subcontractor.getId().toString())))
                .andExpect(jsonPath("$.data.locations[*].id")
                        .value(hasItem(startLocation.getId().toString())));
    }

    @Test
    void softDeletedOperationIsOmittedFromList() throws Exception {
        String id = createOperation("Delete me");

        mockMvc.perform(delete("/api/operations/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/operations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[*].id").value(not(hasItem(id))));
    }

    @Test
    void updateReplacesPassengerAndExtraServiceLists() throws Exception {
        String id = createOperation("Before update");
        OperationRequest update = request(
                "After update",
                LocalDate.of(2026, 12, 10),
                LocalTime.of(10, 0),
                LocalDate.of(2026, 12, 10),
                LocalTime.of(11, 0),
                "vehicle",
                null,
                List.of(passenger("Updated", "Passenger")),
                List.of());

        mockMvc.perform(put("/api/operations/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.operationName").value("After update"))
                .andExpect(jsonPath("$.data.passengerCount").value(1))
                .andExpect(jsonPath("$.data.mainPassenger").value("Updated Passenger"))
                .andExpect(jsonPath("$.data.extraServicesDetails").isEmpty());
    }

    private String createOperation(String name) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/operations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request(
                                name,
                                LocalDate.of(2026, 12, 10),
                                LocalTime.of(9, 0),
                                LocalDate.of(2026, 12, 10),
                                LocalTime.of(10, 0),
                                "vehicle",
                                null,
                                List.of(passenger("First", "Passenger")),
                                List.of(extraService("Airport meet"))))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data")
                .path("id")
                .asText();
    }

    private OperationRequest request(
            String operationName,
            LocalDate startDate,
            LocalTime startTime,
            LocalDate endDate,
            LocalTime endTime,
            String mode,
            UUID subcontractorId,
            List<PassengerRequest> passengers,
            List<ExtraServiceRequest> extraServices) {
        return new OperationRequest(
                customer.getId(),
                "TRANSFER",
                operationName,
                null,
                null,
                null,
                startDate,
                startTime,
                startLocation.getId(),
                null,
                endDate,
                endTime,
                endLocation.getId(),
                mode,
                vehicle.getId(),
                driverId,
                subcontractorId,
                null,
                null,
                new BigDecimal("125.50"),
                "TRY",
                "Cari",
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                passengers,
                extraServices);
    }

    private PassengerRequest passenger(String firstName, String lastName) {
        return new PassengerRequest(
                firstName,
                lastName,
                "555-0000",
                null,
                "TR",
                null,
                null,
                "adult",
                null,
                null);
    }

    private ExtraServiceRequest extraService(String name) {
        return new ExtraServiceRequest(name, new BigDecimal("25.00"), "TRY", null, null, null);
    }
}
