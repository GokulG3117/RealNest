package com.realnest.backend.service.impl;

import com.realnest.backend.model.Property;
import com.realnest.backend.repository.PropertyRepository;
import com.realnest.backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PropertyServiceImpl implements PropertyService {

    private final PropertyRepository propertyRepository;

    @Override
    public Property createProperty(Property property, Long ownerId) {
        property.setOwnerId(ownerId);
        property.setDateListed(LocalDateTime.now());
        if (property.getStatus() == null) {
            property.setStatus(Property.Status.PENDING);
        }
        return propertyRepository.save(property);
    }

    @Override
    public Optional<Property> getPropertyById(Long id) {
        return propertyRepository.findById(id);
    }

    @Override
    public List<Property> getAllProperties() {
        return propertyRepository.findAll();
    }

    @Override
    public Property updateProperty(Long id, Property propertyDetails, Long requesterId, boolean isAdmin) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));

        if (!isAdmin && (property.getOwnerId() == null || !property.getOwnerId().equals(requesterId))) {
            throw new RuntimeException("Forbidden: not the owner");
        }

        property.setTitle(propertyDetails.getTitle());
        property.setDescription(propertyDetails.getDescription());
        property.setPrice(propertyDetails.getPrice());
        property.setType(propertyDetails.getType());
        property.setLocation(propertyDetails.getLocation());

        return propertyRepository.save(property);
    }

    @Override
    public void deleteProperty(Long id, Long requesterId, boolean isAdmin) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));
        if (!isAdmin && (property.getOwnerId() == null || !property.getOwnerId().equals(requesterId))) {
            throw new RuntimeException("Forbidden: not the owner");
        }
        propertyRepository.delete(property);
    }

    @Override
    public List<Property> findPropertiesByOwner(Long ownerId) {
        return propertyRepository.findByOwnerId(ownerId);
    }

    @Override
    public List<Property> search(String location, String type, BigDecimal minPrice, BigDecimal maxPrice, String q) {
        return propertyRepository.search(location, type, minPrice, maxPrice, q);
    }

    @Override
    public Property setStatus(Long id, Property.Status status) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));
        property.setStatus(status);
        return propertyRepository.save(property);
    }

    @Override
    public Page<Property> searchPaged(String location, String type, BigDecimal minPrice, BigDecimal maxPrice, String q, Pageable pageable) {
        return propertyRepository.searchPaged(location, type, minPrice, maxPrice, q, pageable);
    }

    @Override
    public Page<Property> searchPagedVisible(Long ownerId, Property.Status status, String location, String type, BigDecimal minPrice, BigDecimal maxPrice, String q, Pageable pageable) {
        return propertyRepository.searchPagedVisible(ownerId, status, location, type, minPrice, maxPrice, q, pageable);
    }

    @Override
    public Property setImageUrl(Long id, String imageUrl, Long requesterId, boolean isAdmin) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));
        if (!isAdmin && (requesterId == null || !requesterId.equals(property.getOwnerId()))) {
            throw new RuntimeException("Forbidden: cannot modify image for this property");
        }
        property.setImageUrl(imageUrl);
        return propertyRepository.save(property);
    }
}
