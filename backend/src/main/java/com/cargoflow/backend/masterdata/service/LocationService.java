package com.cargoflow.backend.masterdata.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cargoflow.backend.masterdata.dto.LocationResponse;
import com.cargoflow.backend.masterdata.repository.LocationRepository;

@Service
@Transactional(readOnly = true)
public class LocationService {

    private final LocationRepository locationRepository;

    public LocationService(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    public List<LocationResponse> findAll() {
        return locationRepository.findAllByArchivedAtIsNullOrderByNameAsc()
                .stream()
                .map(LocationResponse::from)
                .toList();
    }
}
