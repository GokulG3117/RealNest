package com.realnest.backend.service.impl;

import com.realnest.backend.model.Property;
import com.realnest.backend.repository.PropertyRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PropertyServiceImplTest {

    @Mock
    private PropertyRepository propertyRepository;

    @InjectMocks
    private PropertyServiceImpl service;

    @BeforeEach
    void setup() {
    }

    @Test
    void createProperty_setsOwnerDateAndDefaultsStatusPending() {
        // Arrange
        Property input = Property.builder()
                .title("T")
                .description("D")
                .price(new BigDecimal("123"))
                .type("SALE")
                .location("NY")
                .build();

        when(propertyRepository.save(any(Property.class))).thenAnswer(inv -> inv.getArgument(0));

        // Act
        Property saved = service.createProperty(input, 99L);

        // Assert
        assertEquals(99L, saved.getOwnerId());
        assertNotNull(saved.getDateListed());
        assertEquals(Property.Status.PENDING, saved.getStatus());
    }

    @Test
    void updateProperty_allowsOwner_updatesFields() {
        // Arrange existing entity
        Property existing = Property.builder()
                .id(1L)
                .ownerId(7L)
                .title("Old")
                .description("Old")
                .price(new BigDecimal("100"))
                .type("SALE")
                .location("X")
                .status(Property.Status.PENDING)
                .dateListed(LocalDateTime.now())
                .build();

        when(propertyRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(propertyRepository.save(any(Property.class))).thenAnswer(inv -> inv.getArgument(0));

        Property update = Property.builder()
                .title("New")
                .description("NewD")
                .price(new BigDecimal("200"))
                .type("RENT")
                .location("Y")
                .build();

        // Act
        Property result = service.updateProperty(1L, update, 7L, false);

        // Assert
        assertEquals("New", result.getTitle());
        assertEquals("NewD", result.getDescription());
        assertEquals(new BigDecimal("200"), result.getPrice());
        assertEquals("RENT", result.getType());
        assertEquals("Y", result.getLocation());
    }

    @Test
    void updateProperty_nonOwnerForbidden_throws() {
        Property existing = Property.builder().id(1L).ownerId(7L).build();
        when(propertyRepository.findById(1L)).thenReturn(Optional.of(existing));

        Property update = Property.builder().title("New").build();

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.updateProperty(1L, update, 8L, false));
        assertTrue(ex.getMessage().toLowerCase().contains("forbidden"));
    }

    @Test
    void deleteProperty_adminAllowed() {
        Property existing = Property.builder().id(1L).ownerId(7L).build();
        when(propertyRepository.findById(1L)).thenReturn(Optional.of(existing));

        service.deleteProperty(1L, null, true);

        verify(propertyRepository).delete(existing);
    }

    @Test
    void setStatus_updatesStatus() {
        Property existing = Property.builder().id(1L).status(Property.Status.PENDING).build();
        when(propertyRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(propertyRepository.save(any(Property.class))).thenAnswer(inv -> inv.getArgument(0));

        Property updated = service.setStatus(1L, Property.Status.APPROVED);
        assertEquals(Property.Status.APPROVED, updated.getStatus());
    }
}
