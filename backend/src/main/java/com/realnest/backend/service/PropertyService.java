package com.realnest.backend.service;

import com.realnest.backend.model.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PropertyService {

    Property createProperty(Property property, Long ownerId);

    Optional<Property> getPropertyById(Long id);

    List<Property> getAllProperties();

    Property updateProperty(Long id, Property propertyDetails, Long requesterId, boolean isAdmin);

    void deleteProperty(Long id, Long requesterId, boolean isAdmin);

    List<Property> findPropertiesByOwner(Long ownerId);

    List<Property> search(String location, String type, BigDecimal minPrice, BigDecimal maxPrice, String q);

    Property setStatus(Long id, Property.Status status);

    Page<Property> searchPaged(String location, String type, BigDecimal minPrice, BigDecimal maxPrice, String q, Pageable pageable);

    Page<Property> searchPagedVisible(Long ownerId, Property.Status status, String location, String type, BigDecimal minPrice, BigDecimal maxPrice, String q, Pageable pageable);

    Property setImageUrl(Long id, String imageUrl, Long requesterId, boolean isAdmin);
}
