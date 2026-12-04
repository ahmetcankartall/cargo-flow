package com.cargoflow.backend.operations.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

import org.hibernate.annotations.Check;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.entity.Driver;
import com.cargoflow.backend.masterdata.entity.Location;
import com.cargoflow.backend.masterdata.entity.Subcontractor;
import com.cargoflow.backend.masterdata.entity.Vehicle;
import com.cargoflow.backend.pricelists.entity.PriceList;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "operations")
@Check(constraints = """
        mode IN ('vehicle', 'subcontractor')
        AND (
            (mode = 'subcontractor' AND subcontractor_id IS NOT NULL)
            OR (mode = 'vehicle' AND subcontractor_id IS NULL)
        )
        AND (
            start_date < end_date
            OR (start_date = end_date AND start_time <= end_time)
        )
        AND (subcontractor_price IS NULL OR subcontractor_price >= 0)
        AND (subcontractor_currency IS NULL OR subcontractor_currency IN ('TRY', 'USD', 'EUR'))
        AND (price IS NULL OR price >= 0)
        AND price_currency IN ('TRY', 'USD', 'EUR')
        AND (payment_type IS NULL OR payment_type IN ('CURRENT', 'CASH'))
        AND status IN ('REQUESTED', 'RESERVED', 'PLANNED', 'WAITING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW')
        AND (commission_price IS NULL OR commission_price >= 0)
        AND (commission_currency IS NULL OR commission_currency IN ('TRY', 'USD', 'EUR'))
        AND (flight_direction IS NULL OR flight_direction IN ('arrival', 'departure'))
        AND invoice_status IN ('NOT_INVOICED', 'INVOICED', 'PROFORMA')
        AND (invoice_amount IS NULL OR invoice_amount >= 0)
        AND (invoice_currency IS NULL OR invoice_currency IN ('TRY', 'USD', 'EUR'))
        """)
public class Operation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(name = "operation_type", nullable = false, length = 100)
    private String operationType;

    @Column(name = "operation_name", nullable = false, length = 200)
    private String operationName;

    @Column(name = "reference", length = 100)
    private String reference;

    @Column(name = "operation_code", length = 100)
    private String operationCode;

    @Column(name = "operation_group", length = 100)
    private String operationGroup;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "start_location_id", nullable = false)
    private Location startLocation;

    @Column(columnDefinition = "TEXT")
    private String stop;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "end_location_id", nullable = false)
    private Location endLocation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OperationMode mode;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "driver_id")
    private Driver driver;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "subcontractor_id")
    private Subcontractor subcontractor;

    @Column(name = "subcontractor_vehicle_info", length = 100)
    private String subcontractorVehicleInfo;

    @Column(name = "subcontractor_price", precision = 14, scale = 2)
    private BigDecimal subcontractorPrice;

    @Enumerated(EnumType.STRING)
    @Column(name = "subcontractor_currency", length = 3)
    private Currency subcontractorCurrency;

    @Column(precision = 14, scale = 2)
    private BigDecimal price;

    @Enumerated(EnumType.STRING)
    @Column(name = "price_currency", nullable = false, length = 3)
    private Currency priceCurrency = Currency.TRY;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_type", length = 30)
    private OperationPaymentType paymentType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OperationStatus status = OperationStatus.PLANNED;

    @Enumerated(EnumType.STRING)
    @Column(name = "invoice_status", nullable = false, length = 30)
    private OperationInvoiceStatus invoiceStatus = OperationInvoiceStatus.NOT_INVOICED;

    @Column(name = "invoice_amount", precision = 14, scale = 2)
    private BigDecimal invoiceAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "invoice_currency", length = 3)
    private Currency invoiceCurrency;

    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "applied_price_list_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private PriceList appliedPriceList;

    @Column(name = "commission_price", precision = 14, scale = 2)
    private BigDecimal commissionPrice;

    @Enumerated(EnumType.STRING)
    @Column(name = "commission_currency", length = 3)
    private Currency commissionCurrency;

    @Column(name = "commission_account_name", length = 200)
    private String commissionAccountName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "driver_note", columnDefinition = "TEXT")
    private String driverNote;

    @Column(name = "meeting_point", columnDefinition = "TEXT")
    private String meetingPoint;

    @Column(name = "flight_time")
    private LocalTime flightTime;

    @Column(name = "flight_code", length = 30)
    private String flightCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "flight_direction", length = 20)
    private FlightDirection flightDirection;

    @Column(name = "flight_terminal", length = 50)
    private String flightTerminal;

    @Column(name = "greeting_staff", length = 200)
    private String greetingStaff;

    @Column(name = "guide_name", length = 200)
    private String guideName;

    @Column(name = "guide_phone", length = 40)
    private String guidePhone;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    protected Operation() {
    }

    public Operation(
            Customer customer,
            String operationType,
            String operationName,
            LocalDate startDate,
            LocalTime startTime,
            Location startLocation,
            LocalDate endDate,
            LocalTime endTime,
            Location endLocation,
            OperationMode mode) {
        this.customer = customer;
        this.operationType = operationType;
        this.operationName = operationName;
        this.startDate = startDate;
        this.startTime = startTime;
        this.startLocation = startLocation;
        this.endDate = endDate;
        this.endTime = endTime;
        this.endLocation = endLocation;
        this.mode = mode;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public Customer getCustomer() {
        return customer;
    }

    public String getOperationType() {
        return operationType;
    }

    public String getOperationName() {
        return operationName;
    }

    public String getReference() {
        return reference;
    }

    public void setReference(String reference) {
        this.reference = reference;
    }

    public String getOperationCode() {
        return operationCode;
    }

    public void setOperationCode(String operationCode) {
        this.operationCode = operationCode;
    }

    public String getOperationGroup() {
        return operationGroup;
    }

    public void setOperationGroup(String operationGroup) {
        this.operationGroup = operationGroup;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public Location getStartLocation() {
        return startLocation;
    }

    public String getStop() {
        return stop;
    }

    public void setStop(String stop) {
        this.stop = stop;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public Location getEndLocation() {
        return endLocation;
    }

    public OperationMode getMode() {
        return mode;
    }

    public void setMode(OperationMode mode) {
        this.mode = mode;
    }

    public Vehicle getVehicle() {
        return vehicle;
    }

    public void setVehicle(Vehicle vehicle) {
        this.vehicle = vehicle;
    }

    public Driver getDriver() {
        return driver;
    }

    public void setDriver(Driver driver) {
        this.driver = driver;
    }

    public Subcontractor getSubcontractor() {
        return subcontractor;
    }

    public void setSubcontractor(Subcontractor subcontractor) {
        this.subcontractor = subcontractor;
    }

    public String getSubcontractorVehicleInfo() {
        return subcontractorVehicleInfo;
    }

    public void setSubcontractorVehicleInfo(String subcontractorVehicleInfo) {
        this.subcontractorVehicleInfo = subcontractorVehicleInfo;
    }

    public BigDecimal getSubcontractorPrice() {
        return subcontractorPrice;
    }

    public void setSubcontractorPrice(BigDecimal subcontractorPrice) {
        this.subcontractorPrice = subcontractorPrice;
    }

    public Currency getSubcontractorCurrency() {
        return subcontractorCurrency;
    }

    public void setSubcontractorCurrency(Currency subcontractorCurrency) {
        this.subcontractorCurrency = subcontractorCurrency;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Currency getPriceCurrency() {
        return priceCurrency;
    }

    public void setPriceCurrency(Currency priceCurrency) {
        this.priceCurrency = priceCurrency;
    }

    public OperationPaymentType getPaymentType() {
        return paymentType;
    }

    public void setPaymentType(OperationPaymentType paymentType) {
        this.paymentType = paymentType;
    }

    public OperationStatus getStatus() {
        return status;
    }

    public void setStatus(OperationStatus status) {
        this.status = status;
    }

    public OperationInvoiceStatus getInvoiceStatus() {
        return invoiceStatus;
    }

    public void setInvoiceStatus(OperationInvoiceStatus invoiceStatus) {
        this.invoiceStatus = invoiceStatus;
    }

    public BigDecimal getInvoiceAmount() {
        return invoiceAmount;
    }

    public void setInvoiceAmount(BigDecimal invoiceAmount) {
        this.invoiceAmount = invoiceAmount;
    }

    public Currency getInvoiceCurrency() {
        return invoiceCurrency;
    }

    public void setInvoiceCurrency(Currency invoiceCurrency) {
        this.invoiceCurrency = invoiceCurrency;
    }

    public PriceList getAppliedPriceList() {
        return appliedPriceList;
    }

    public void setAppliedPriceList(PriceList appliedPriceList) {
        this.appliedPriceList = appliedPriceList;
    }

    public BigDecimal getCommissionPrice() {
        return commissionPrice;
    }

    public void setCommissionPrice(BigDecimal commissionPrice) {
        this.commissionPrice = commissionPrice;
    }

    public Currency getCommissionCurrency() {
        return commissionCurrency;
    }

    public void setCommissionCurrency(Currency commissionCurrency) {
        this.commissionCurrency = commissionCurrency;
    }

    public String getCommissionAccountName() {
        return commissionAccountName;
    }

    public void setCommissionAccountName(String commissionAccountName) {
        this.commissionAccountName = commissionAccountName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDriverNote() {
        return driverNote;
    }

    public void setDriverNote(String driverNote) {
        this.driverNote = driverNote;
    }

    public String getMeetingPoint() {
        return meetingPoint;
    }

    public void setMeetingPoint(String meetingPoint) {
        this.meetingPoint = meetingPoint;
    }

    public LocalTime getFlightTime() {
        return flightTime;
    }

    public void setFlightTime(LocalTime flightTime) {
        this.flightTime = flightTime;
    }

    public String getFlightCode() {
        return flightCode;
    }

    public void setFlightCode(String flightCode) {
        this.flightCode = flightCode;
    }

    public FlightDirection getFlightDirection() {
        return flightDirection;
    }

    public void setFlightDirection(FlightDirection flightDirection) {
        this.flightDirection = flightDirection;
    }

    public String getFlightTerminal() {
        return flightTerminal;
    }

    public void setFlightTerminal(String flightTerminal) {
        this.flightTerminal = flightTerminal;
    }

    public String getGreetingStaff() {
        return greetingStaff;
    }

    public void setGreetingStaff(String greetingStaff) {
        this.greetingStaff = greetingStaff;
    }

    public String getGuideName() {
        return guideName;
    }

    public void setGuideName(String guideName) {
        this.guideName = guideName;
    }

    public String getGuidePhone() {
        return guidePhone;
    }

    public void setGuidePhone(String guidePhone) {
        this.guidePhone = guidePhone;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(Instant deletedAt) {
        this.deletedAt = deletedAt;
    }

    public enum OperationMode {
        vehicle,
        subcontractor
    }

    public enum OperationStatus {
        REQUESTED,
        RESERVED,
        PLANNED,
        WAITING,
        IN_PROGRESS,
        COMPLETED,
        CANCELLED,
        NO_SHOW
    }

    public enum OperationInvoiceStatus {
        NOT_INVOICED,
        INVOICED,
        PROFORMA
    }

    public enum OperationPaymentType {
        CURRENT,
        CASH
    }

    public enum Currency {
        TRY,
        USD,
        EUR
    }

    public enum FlightDirection {
        arrival,
        departure
    }
}
