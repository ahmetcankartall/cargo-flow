package com.cargoflow.backend.masterdata.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cargoflow.backend.masterdata.dto.DriverResponse;
import com.cargoflow.backend.masterdata.repository.DriverRepository;

@Service
@Transactional(readOnly = true)
public class DriverService {

    private final DriverRepository driverRepository;

    public DriverService(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    public List<DriverResponse> findAll() {
        return driverRepository.findAllByArchivedAtIsNullOrderByLastNameAscFirstNameAsc()
                .stream()
                .map(DriverResponse::from)
                .toList();
    }
}
