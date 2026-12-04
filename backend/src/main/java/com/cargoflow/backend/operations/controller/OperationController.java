package com.cargoflow.backend.operations.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cargoflow.backend.api.ApiResponse;
import com.cargoflow.backend.operations.dto.OperationLookupResponse;
import com.cargoflow.backend.operations.dto.OperationRequest;
import com.cargoflow.backend.operations.dto.OperationResponse;
import com.cargoflow.backend.operations.service.OperationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/operations")
public class OperationController {

    private final OperationService operationService;

    public OperationController(OperationService operationService) {
        this.operationService = operationService;
    }

    @GetMapping
    public ApiResponse<List<OperationResponse>> findAll() {
        return ApiResponse.success(operationService.findAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<OperationResponse> findById(@PathVariable UUID id) {
        return ApiResponse.success(operationService.findById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<OperationResponse> create(@Valid @RequestBody OperationRequest request) {
        return ApiResponse.success(operationService.create(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<OperationResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody OperationRequest request) {
        return ApiResponse.success(operationService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        operationService.delete(id);
        return ApiResponse.success(null);
    }

    @GetMapping("/lookups")
    public ApiResponse<OperationLookupResponse> lookups() {
        return ApiResponse.success(operationService.lookups());
    }
}
