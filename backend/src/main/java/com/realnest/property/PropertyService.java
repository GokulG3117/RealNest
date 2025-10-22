package com.realnest.property;

import com.realnest.property.dto.CreatePropertyRequest;
import com.realnest.property.dto.UpdatePropertyRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository repo;

    public PropertyService(PropertyRepository repo) {
        this.repo = repo;
    }

    @Transactional
    public Property create(CreatePropertyRequest req) {
        Property p = new Property();
        p.setTitle(req.getTitle());
        p.setDescription(req.getDescription());
        p.setType(req.getType());
        p.setLocation(req.getLocation());
        p.setPrice(req.getPrice());
        p.setCreatedBy(req.getCreatedBy());
        // status defaults to PENDING
        return repo.save(p);
    }

    @Transactional(readOnly = true)
    public List<Property> list() {
        return repo.findAll();
    }

    @Transactional(readOnly = true)
    public Property get(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found"));
    }

    @Transactional
    public Property update(Long id, UpdatePropertyRequest req) {
        Property p = get(id);
        p.setTitle(req.getTitle());
        p.setDescription(req.getDescription());
        p.setType(req.getType());
        p.setLocation(req.getLocation());
        p.setPrice(req.getPrice());
        return repo.save(p);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Property not found");
        }
        repo.deleteById(id);
    }
}
