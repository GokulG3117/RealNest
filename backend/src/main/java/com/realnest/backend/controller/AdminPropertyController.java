package com.realnest.backend.controller;

import com.realnest.backend.model.Property;
import com.realnest.backend.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

@RestController
@RequestMapping("/api/admin/properties")
@RequiredArgsConstructor
public class AdminPropertyController {

    private final PropertyService propertyService;

    @Operation(summary = "Approve property", description = "Admin approves a property (status=APPROVED)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Approved"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Forbidden"),
            @ApiResponse(responseCode = "404", description = "Not Found")
    })
    @PutMapping("/{id}/approve")
    public ResponseEntity<Property> approve(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.setStatus(id, Property.Status.APPROVED));
    }

    @Operation(summary = "Reject property", description = "Admin rejects a property (status=REJECTED)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Rejected"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Forbidden"),
            @ApiResponse(responseCode = "404", description = "Not Found")
    })
    @PutMapping("/{id}/reject")
    public ResponseEntity<Property> reject(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.setStatus(id, Property.Status.REJECTED));
    }

    @Operation(summary = "Delete property (admin)", description = "Admin deletes any property")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Deleted"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "403", description = "Forbidden"),
            @ApiResponse(responseCode = "404", description = "Not Found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> adminDelete(@PathVariable Long id, Authentication authentication) {
        // Admin is enforced by SecurityConfig; pass isAdmin=true
        propertyService.deleteProperty(id, null, true);
        return ResponseEntity.noContent().build();
    }
}
