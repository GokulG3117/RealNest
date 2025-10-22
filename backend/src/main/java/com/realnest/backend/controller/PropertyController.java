package com.realnest.backend.controller;

import com.realnest.backend.model.Property;
import com.realnest.backend.service.PropertyService;
import com.realnest.backend.service.CloudinaryService;
import com.realnest.backend.repository.UserRepository;
import com.realnest.backend.dto.CreatePropertyRequest;
import com.realnest.backend.dto.UpdatePropertyRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    @Operation(summary = "Create a property", description = "Authenticated users create PENDING properties; visible to owner/admin until approved.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Created", content = @Content(schema = @Schema(implementation = Property.class))),
            @ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @PostMapping
    public ResponseEntity<Property> createProperty(Authentication authentication, @Valid @RequestBody CreatePropertyRequest req) {
        Long ownerId = null;
        if (authentication != null && authentication.getName() != null) {
            ownerId = userRepository.findByEmail(authentication.getName())
                    .map(u -> u.getId())
                    .orElse(null);
        }
        Property property = Property.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .price(req.getPrice())
                .type(req.getType())
                .location(req.getLocation())
                .build();
        return ResponseEntity.ok(propertyService.createProperty(property, ownerId));
    }

    @Operation(summary = "List properties", description = "Public sees APPROVED only; owner sees theirs; admin sees all.")
    @GetMapping
    public ResponseEntity<List<Property>> getAllProperties(Authentication authentication) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long requesterId = null;
        if (authentication != null && authentication.getName() != null) {
            requesterId = userRepository.findByEmail(authentication.getName()).map(u -> u.getId()).orElse(null);
        }
        List<Property> all = propertyService.getAllProperties();
        if (isAdmin) return ResponseEntity.ok(all);
        Long finalRequesterId = requesterId;
        List<Property> visible = all.stream()
                .filter(p -> p.getStatus() == Property.Status.APPROVED || (finalRequesterId != null && finalRequesterId.equals(p.getOwnerId())))
                .toList();
        return ResponseEntity.ok(visible);
    }

    @Operation(summary = "Search properties (paged)", description = "Paged search with sorting. Public sees APPROVED; owner sees theirs; admin sees all.")
    @GetMapping("/search-paged")
    public ResponseEntity<Page<Property>> searchPaged(Authentication authentication,
                                                      @RequestParam(required = false) String location,
                                                      @RequestParam(required = false) String type,
                                                      @RequestParam(required = false) BigDecimal minPrice,
                                                      @RequestParam(required = false) BigDecimal maxPrice,
                                                      @RequestParam(required = false, name = "q") String q,
                                                      @RequestParam(defaultValue = "0") int page,
                                                      @RequestParam(defaultValue = "12") int size,
                                                      @RequestParam(defaultValue = "dateListed") String sortBy,
                                                      @RequestParam(defaultValue = "desc") String dir) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long requesterId = null;
        if (authentication != null && authentication.getName() != null) {
            requesterId = userRepository.findByEmail(authentication.getName()).map(u -> u.getId()).orElse(null);
        }
        Sort sort = Sort.by(Sort.Direction.fromString(dir), sortBy);
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(100, size)), sort);

        if (isAdmin) {
            Page<Property> results = propertyService.searchPaged(location, type, minPrice, maxPrice, q, pageable);
            return ResponseEntity.ok(results);
        }
        Page<Property> results = propertyService.searchPagedVisible(requesterId, Property.Status.APPROVED, location, type, minPrice, maxPrice, q, pageable);
        return ResponseEntity.ok(results);
    }

    @Operation(summary = "Upload property image", description = "Upload an image to Cloudinary and save URL on the property. Owner or ADMIN only.")
    @PostMapping(value = "/{id}/image", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadImage(@PathVariable Long id,
                                         Authentication authentication,
                                         @org.springframework.web.bind.annotation.RequestPart("file") org.springframework.web.multipart.MultipartFile file) throws Exception {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).body(java.util.Map.of("message", "Unauthorized"));
        }
        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long requesterId = userRepository.findByEmail(authentication.getName()).map(u -> u.getId()).orElse(null);
        String url = cloudinaryService.uploadImage(file, "realnest/properties");
        Property updated = propertyService.setImageUrl(id, url, requesterId, isAdmin);
        return ResponseEntity.ok(java.util.Map.of("imageUrl", updated.getImageUrl()));
    }

    @Operation(summary = "Search properties", description = "Filter by location, type, price range, and keyword. Visibility rules apply as list.")
    @GetMapping("/search")
    public ResponseEntity<List<Property>> search(Authentication authentication,
                                                 @Parameter(description = "Location contains") @RequestParam(required = false) String location,
                                                 @Parameter(description = "Type SALE or RENT") @RequestParam(required = false) String type,
                                                 @Parameter(description = "Minimum price") @RequestParam(required = false) BigDecimal minPrice,
                                                 @Parameter(description = "Maximum price") @RequestParam(required = false) BigDecimal maxPrice,
                                                 @Parameter(description = "Keyword against title/description") @RequestParam(required = false, name = "q") String q) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long requesterId = null;
        if (authentication != null && authentication.getName() != null) {
            requesterId = userRepository.findByEmail(authentication.getName()).map(u -> u.getId()).orElse(null);
        }
        List<Property> results = propertyService.search(location, type, minPrice, maxPrice, q);
        if (isAdmin) return ResponseEntity.ok(results);
        Long finalRequesterId = requesterId;
        List<Property> visible = results.stream()
                .filter(p -> p.getStatus() == Property.Status.APPROVED || (finalRequesterId != null && finalRequesterId.equals(p.getOwnerId())))
                .toList();
        return ResponseEntity.ok(visible);
    }

    @Operation(summary = "Get property by id", description = "Public can view APPROVED; owner/admin can view any.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Found", content = @Content(schema = @Schema(implementation = Property.class))),
            @ApiResponse(responseCode = "404", description = "Not Found")
    })
    @GetMapping("/{id}")
    public ResponseEntity<Property> getPropertyById(Authentication authentication, @PathVariable Long id) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long requesterId = null;
        if (authentication != null && authentication.getName() != null) {
            requesterId = userRepository.findByEmail(authentication.getName()).map(u -> u.getId()).orElse(null);
        }
        Long finalRequesterId = requesterId;
        return propertyService.getPropertyById(id)
                .filter(p -> isAdmin || p.getStatus() == Property.Status.APPROVED || (finalRequesterId != null && finalRequesterId.equals(p.getOwnerId())))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Update property", description = "Owner or admin can update a property.")
    @PutMapping("/{id}")
    public ResponseEntity<Property> updateProperty(Authentication authentication,
                                                   @PathVariable Long id,
                                                   @Valid @RequestBody UpdatePropertyRequest req) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long requesterId = null;
        if (authentication != null && authentication.getName() != null) {
            requesterId = userRepository.findByEmail(authentication.getName())
                    .map(u -> u.getId())
                    .orElse(null);
        }
        Property propertyDetails = Property.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .price(req.getPrice())
                .type(req.getType())
                .location(req.getLocation())
                .build();
        return ResponseEntity.ok(propertyService.updateProperty(id, propertyDetails, requesterId, isAdmin));
    }

    @Operation(summary = "Delete property", description = "Owner or admin can delete a property.")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProperty(Authentication authentication, @PathVariable Long id) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        Long requesterId = null;
        if (authentication != null && authentication.getName() != null) {
            requesterId = userRepository.findByEmail(authentication.getName())
                    .map(u -> u.getId())
                    .orElse(null);
        }
        propertyService.deleteProperty(id, requesterId, isAdmin);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "List properties by owner", description = "Admin only should use this for moderation; UI uses Dashboard for owner view.")
    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<Property>> getPropertiesByOwner(@PathVariable Long ownerId) {
        return ResponseEntity.ok(propertyService.findPropertiesByOwner(ownerId));
    }
}
