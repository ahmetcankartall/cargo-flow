package com.cargoflow.backend.operations.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.Check;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
        name = "operation_extra_services",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_operation_extra_services_order",
                columnNames = {"operation_id", "sort_order"}))
@Check(constraints = """
        (price IS NULL OR price >= 0)
        AND (currency IS NULL OR currency IN ('TRY', 'USD', 'EUR'))
        AND (cost_price IS NULL OR cost_price >= 0)
        AND (cost_currency IS NULL OR cost_currency IN ('TRY', 'USD', 'EUR'))
        """)
public class OperationExtraService {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "operation_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Operation operation;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(name = "service_name", nullable = false, length = 200)
    private String serviceName;

    @Column(precision = 14, scale = 2)
    private BigDecimal price;

    @Column(length = 3)
    private String currency;

    @Column(length = 200)
    private String supplier;

    @Column(name = "cost_price", precision = 14, scale = 2)
    private BigDecimal costPrice;

    @Column(name = "cost_currency", length = 3)
    private String costCurrency;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected OperationExtraService() {
    }

    public OperationExtraService(
            Operation operation,
            int sortOrder,
            String serviceName,
            BigDecimal price,
            String currency,
            String supplier,
            BigDecimal costPrice,
            String costCurrency) {
        this.operation = operation;
        this.sortOrder = sortOrder;
        this.serviceName = serviceName;
        this.price = price;
        this.currency = currency;
        this.supplier = supplier;
        this.costPrice = costPrice;
        this.costCurrency = costCurrency;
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

    public Operation getOperation() {
        return operation;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public String getServiceName() {
        return serviceName;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public String getCurrency() {
        return currency;
    }

    public String getSupplier() {
        return supplier;
    }

    public BigDecimal getCostPrice() {
        return costPrice;
    }

    public String getCostCurrency() {
        return costCurrency;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
