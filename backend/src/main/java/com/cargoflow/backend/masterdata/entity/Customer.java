package com.cargoflow.backend.masterdata.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "customers")
public class Customer extends MasterDataEntity {

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 50)
    private String code;

    @Column(length = 40)
    private String phone;

    @Column(length = 254)
    private String email;

    @Column(name = "tax_number", length = 50)
    private String taxNumber;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(columnDefinition = "TEXT")
    private String notes;

    protected Customer() {
    }

    public Customer(
            String name,
            String code,
            String phone,
            String email,
            String taxNumber,
            String address,
            String notes) {
        this.name = name;
        this.code = code;
        this.phone = phone;
        this.email = email;
        this.taxNumber = taxNumber;
        this.address = address;
        this.notes = notes;
    }

    public void update(
            String name,
            String code,
            String phone,
            String email,
            String taxNumber,
            String address,
            String notes) {
        this.name = name;
        this.code = code;
        this.phone = phone;
        this.email = email;
        this.taxNumber = taxNumber;
        this.address = address;
        this.notes = notes;
    }

    public String getName() {
        return name;
    }

    public String getCode() {
        return code;
    }

    public String getPhone() {
        return phone;
    }

    public String getEmail() {
        return email;
    }

    public String getTaxNumber() {
        return taxNumber;
    }

    public String getAddress() {
        return address;
    }

    public String getNotes() {
        return notes;
    }
}
