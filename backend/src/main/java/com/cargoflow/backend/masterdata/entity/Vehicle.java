package com.cargoflow.backend.masterdata.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "vehicles")
public class Vehicle extends MasterDataEntity {

    @Column(nullable = false, length = 20)
    private String plate;

    @Column(name = "vehicle_type", nullable = false, length = 100)
    private String vehicleType;

    @Column(name = "group_name", length = 50)
    private String groupName;

    @Column(length = 100)
    private String brand;

    @Column(length = 100)
    private String model;

    private Short year;

    @Column(name = "seat_count")
    private Short seatCount;

    protected Vehicle() {
    }

    public Vehicle(String plate, String vehicleType) {
        this.plate = plate;
        this.vehicleType = vehicleType;
    }

    public String getPlate() {
        return plate;
    }

    public String getVehicleType() {
        return vehicleType;
    }

    public String getGroupName() {
        return groupName;
    }

    public String getBrand() {
        return brand;
    }

    public String getModel() {
        return model;
    }

    public Short getYear() {
        return year;
    }

    public Short getSeatCount() {
        return seatCount;
    }
}
