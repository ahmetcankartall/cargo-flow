package com.cargoflow.backend.pricelists;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import java.util.List;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import com.cargoflow.backend.masterdata.entity.Customer;
import com.cargoflow.backend.masterdata.entity.Subcontractor;
import com.cargoflow.backend.masterdata.repository.CustomerRepository;
import com.cargoflow.backend.masterdata.repository.SubcontractorRepository;
import com.cargoflow.backend.pricelists.entity.PriceList;
import com.cargoflow.backend.pricelists.entity.PriceList.PriceListStatus;
import com.cargoflow.backend.pricelists.entity.PriceList.PriceListType;
import com.cargoflow.backend.pricelists.entity.PriceListItem;
import com.cargoflow.backend.pricelists.entity.PriceListItem.Currency;
import com.cargoflow.backend.pricelists.repository.PriceListItemRepository;
import com.cargoflow.backend.pricelists.repository.PriceListRepository;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:cargoflow-price-lists;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;NON_KEYWORDS=YEAR"
})
class PriceListRepositoryIntegrationTests {

    private static final LocalDate START_DATE = LocalDate.of(2026, 12, 1);
    private static final LocalDate END_DATE = LocalDate.of(2026, 12, 31);

    @Autowired
    private PriceListRepository priceListRepository;

    @Autowired
    private PriceListItemRepository itemRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private SubcontractorRepository subcontractorRepository;

    @Autowired
    private EntityManager entityManager;

    private Customer customer;
    private Subcontractor subcontractor;

    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        customer = customerRepository.saveAndFlush(
                new Customer("Price list customer " + suffix, null, null, null, null, null, null));
        subcontractor = subcontractorRepository.saveAndFlush(
                new Subcontractor("Price list supplier " + suffix));
    }

    @Test
    void savesCustomerPriceListAndReturnsOrderedItems() {
        PriceList priceList = priceListRepository.saveAndFlush(priceList(
                PriceListType.CUSTOMER,
                customer,
                null,
                START_DATE,
                END_DATE));
        itemRepository.saveAllAndFlush(List.of(
                new PriceListItem(priceList, 2, new BigDecimal("200.00"), Currency.USD),
                new PriceListItem(priceList, 1, new BigDecimal("100.00"), Currency.TRY)));

        assertEquals(1, priceListRepository.findByArchivedAtIsNullOrderByStartDateDesc().size());
        List<PriceListItem> items =
                itemRepository.findByPriceListIdOrderBySortOrderAsc(priceList.getId());
        assertEquals(List.of(1, 2), items.stream().map(PriceListItem::getSortOrder).toList());
        assertEquals(2, itemRepository.countByPriceListId(priceList.getId()));
    }

    @Test
    void savesSupplierPriceListWithOnlySubcontractorOwner() {
        PriceList saved = priceListRepository.saveAndFlush(priceList(
                PriceListType.SUPPLIER,
                null,
                subcontractor,
                START_DATE,
                END_DATE));

        assertEquals(subcontractor.getId(), saved.getSubcontractor().getId());
        assertNull(saved.getCustomer());
    }

    @Test
    void rejectsGeneralPriceListWithCustomerOwner() {
        assertThrows(
                DataIntegrityViolationException.class,
                () -> priceListRepository.saveAndFlush(priceList(
                        PriceListType.GENERAL,
                        customer,
                        null,
                        START_DATE,
                        END_DATE)));
    }

    @Test
    void rejectsCustomerPriceListWithoutCustomerOwner() {
        assertThrows(
                DataIntegrityViolationException.class,
                () -> priceListRepository.saveAndFlush(priceList(
                        PriceListType.CUSTOMER,
                        null,
                        null,
                        START_DATE,
                        END_DATE)));
    }

    @Test
    void rejectsEndDateBeforeStartDate() {
        assertThrows(
                DataIntegrityViolationException.class,
                () -> priceListRepository.saveAndFlush(priceList(
                        PriceListType.CUSTOMER,
                        customer,
                        null,
                        END_DATE,
                        START_DATE)));
    }

    @Test
    void rejectsDuplicateSortOrderWithinPriceList() {
        PriceList priceList = priceListRepository.saveAndFlush(priceList(
                PriceListType.CUSTOMER,
                customer,
                null,
                START_DATE,
                END_DATE));
        itemRepository.saveAndFlush(
                new PriceListItem(priceList, 1, new BigDecimal("100.00"), Currency.TRY));

        assertThrows(
                DataIntegrityViolationException.class,
                () -> itemRepository.saveAndFlush(
                        new PriceListItem(priceList, 1, new BigDecimal("200.00"), Currency.USD)));
    }

    @Test
    void archivedPriceListIsExcludedFromActiveQueriesAndCount() {
        PriceList priceList = priceListRepository.saveAndFlush(priceList(
                PriceListType.CUSTOMER,
                customer,
                null,
                START_DATE,
                END_DATE));
        assertEquals(1, priceListRepository.countByArchivedAtIsNull());

        priceList.setArchivedAt(Instant.now());
        priceListRepository.saveAndFlush(priceList);

        assertEquals(0, priceListRepository.countByArchivedAtIsNull());
        assertEquals(0, priceListRepository.findByArchivedAtIsNullOrderByStartDateDesc().size());
        assertTrue(priceListRepository.findByIdAndArchivedAtIsNull(priceList.getId()).isEmpty());
    }

    @Test
    void deletingPriceListCascadesToPriceListItems() {
        PriceList priceList = priceListRepository.saveAndFlush(priceList(
                PriceListType.CUSTOMER,
                customer,
                null,
                START_DATE,
                END_DATE));
        itemRepository.saveAndFlush(
                new PriceListItem(priceList, 1, new BigDecimal("100.00"), Currency.TRY));

        priceListRepository.deleteById(priceList.getId());
        entityManager.flush();

        assertEquals(0, itemRepository.countByPriceListId(priceList.getId()));
    }

    private PriceList priceList(
            PriceListType type,
            Customer customer,
            Subcontractor subcontractor,
            LocalDate startDate,
            LocalDate endDate) {
        return new PriceList(
                PriceListStatus.ACTIVE,
                type,
                "Test price list",
                customer,
                subcontractor,
                startDate,
                endDate,
                null);
    }
}
