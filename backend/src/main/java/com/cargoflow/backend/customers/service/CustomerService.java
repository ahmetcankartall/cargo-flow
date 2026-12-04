package com.cargoflow.backend.customers.service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.cargoflow.backend.customers.dto.CustomerRequest;
import com.cargoflow.backend.customers.dto.CustomerResponse;
import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.repository.CustomerRepository;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> findAll() {
        return customerRepository.findAllByArchivedAtIsNullOrderByNameAsc()
                .stream()
                .map(CustomerResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse findById(UUID id) {
        return CustomerResponse.from(findActiveCustomer(id));
    }

    public CustomerResponse create(CustomerRequest request) {
        Customer customer = new Customer(
                request.name(),
                request.code(),
                request.phone(),
                request.email(),
                request.taxNumber(),
                request.address(),
                request.notes());
        return CustomerResponse.from(customerRepository.save(customer));
    }

    public CustomerResponse update(UUID id, CustomerRequest request) {
        Customer customer = findActiveCustomer(id);
        customer.update(
                request.name(),
                request.code(),
                request.phone(),
                request.email(),
                request.taxNumber(),
                request.address(),
                request.notes());
        return CustomerResponse.from(customerRepository.save(customer));
    }

    public void archive(UUID id) {
        Customer customer = findActiveCustomer(id);
        customer.setArchivedAt(Instant.now());
        customerRepository.save(customer);
    }

    private Customer findActiveCustomer(UUID id) {
        return customerRepository.findByIdAndArchivedAtIsNull(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"));
    }
}
