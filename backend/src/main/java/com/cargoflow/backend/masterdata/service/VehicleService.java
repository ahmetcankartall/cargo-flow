package com.cargoflow.backend.masterdata.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cargoflow.backend.masterdata.dto.VehicleResponse;
import com.cargoflow.backend.masterdata.repository.VehicleRepository;

@Service
@Transactional(readOnly = true)
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public VehicleService(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    public List<VehicleResponse> findAll() {
        return vehicleRepository.findAllByArchivedAtIsNullOrderByPlateAsc()
                .stream()
                .map(VehicleResponse::from)
                .toList();
    }
}
