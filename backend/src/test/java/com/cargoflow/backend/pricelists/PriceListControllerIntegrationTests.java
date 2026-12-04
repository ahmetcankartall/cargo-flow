package com.cargoflow.backend.pricelists;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;
import java.util.stream.StreamSupport;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.cargoflow.backend.pricelists.entity.PriceList;
import com.cargoflow.backend.pricelists.entity.PriceListItem;
import com.cargoflow.backend.pricelists.repository.PriceListItemRepository;
import com.cargoflow.backend.pricelists.repository.PriceListRepository;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:cargoflow-price-list-api;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;NON_KEYWORDS=YEAR"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PriceListControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PriceListRepository priceListRepository;

    @Autowired
    private PriceListItemRepository priceListItemRepository;

    @Test
    void listEndpointsReturnApiEnvelope() throws Exception {
        for (String endpoint : new String[] {
                "/api/vehicles",
                "/api/drivers",
                "/api/locations",
                "/api/price-lists"
        }) {
            mockMvc.perform(get(endpoint))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data").isArray());
        }
    }

    @Test
    void priceListResponseIncludesOrderedItemsAndCurrency() throws Exception {
        String listName = "API integration " + UUID.randomUUID();
        PriceList priceList = priceListRepository.saveAndFlush(new PriceList(
                PriceList.PriceListStatus.ACTIVE,
                PriceList.PriceListType.GENERAL,
                listName,
                null,
                null,
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 12, 31),
                null));
        priceListItemRepository.saveAndFlush(new PriceListItem(
                priceList,
                1,
                new BigDecimal("123.45"),
                PriceListItem.Currency.USD));

        String response = mockMvc.perform(get("/api/price-lists"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode data = objectMapper.readTree(response).path("data");
        JsonNode matchingPriceList = StreamSupport.stream(data.spliterator(), false)
                .filter(item -> item.path("id").asText().equals(priceList.getId().toString()))
                .findFirst()
                .orElse(null);

        assertNotNull(matchingPriceList);
        assertEquals(listName, matchingPriceList.path("listName").asText());
        assertEquals("123.45", matchingPriceList.path("prices").get(0).path("amount").asText());
        assertEquals("USD", matchingPriceList.path("prices").get(0).path("currency").asText());
    }
}
