package com.cargoflow.backend.pricelists.entity;

import java.time.LocalDate;

import org.hibernate.annotations.Check;

import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.entity.MasterDataEntity;
import com.cargoflow.backend.masterdata.entity.Subcontractor;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "price_lists")
@Check(constraints = """
        status IN ('ACTIVE', 'PASSIVE')
        AND list_type IN ('GENERAL', 'SUPPLIER', 'CUSTOMER', 'INTERNAL')
        AND end_date >= start_date
        AND (
            (list_type = 'CUSTOMER' AND customer_id IS NOT NULL AND subcontractor_id IS NULL)
            OR (list_type = 'SUPPLIER' AND subcontractor_id IS NOT NULL AND customer_id IS NULL)
            OR (list_type IN ('GENERAL', 'INTERNAL')
                AND customer_id IS NULL AND subcontractor_id IS NULL)
        )
        """)
public class PriceList extends MasterDataEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PriceListStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "list_type", nullable = false, length = 20)
    private PriceListType listType;

    @Column(name = "list_name", nullable = false, length = 200)
    private String listName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subcontractor_id")
    private Subcontractor subcontractor;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(columnDefinition = "TEXT")
    private String description;

    protected PriceList() {
    }

    public PriceList(
            PriceListStatus status,
            PriceListType listType,
            String listName,
            Customer customer,
            Subcontractor subcontractor,
            LocalDate startDate,
            LocalDate endDate,
            String description) {
        this.status = status;
        this.listType = listType;
        this.listName = listName;
        this.customer = customer;
        this.subcontractor = subcontractor;
        this.startDate = startDate;
        this.endDate = endDate;
        this.description = description;
    }

    public PriceListStatus getStatus() {
        return status;
    }

    public PriceListType getListType() {
        return listType;
    }

    public String getListName() {
        return listName;
    }

    public Customer getCustomer() {
        return customer;
    }

    public Subcontractor getSubcontractor() {
        return subcontractor;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public String getDescription() {
        return description;
    }

    public enum PriceListStatus {
        ACTIVE,
        PASSIVE
    }

    public enum PriceListType {
        GENERAL,
        SUPPLIER,
        CUSTOMER,
        INTERNAL
    }
}
