package backend.com.controller;

import backend.com.dto.InventoryLocationRequest;
import backend.com.entity.InventoryLocation;
import backend.com.service.InventoryLocationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory-locations")
public class InventoryLocationController {

    private final InventoryLocationService service;

    public InventoryLocationController(InventoryLocationService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<InventoryLocation>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryLocation> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    // "Where is Brake Pad?" — all bins holding this product, plus the summed total
    @GetMapping("/product/{productId}")
    public ResponseEntity<Map<String, Object>> getByProduct(@PathVariable Long productId) {
        List<InventoryLocation> locations = service.getByProduct(productId);
        int total = service.getTotalStockForProduct(productId);
        return ResponseEntity.ok(Map.of("locations", locations, "totalStock", total));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<InventoryLocation> create(@RequestBody InventoryLocationRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createLocation(req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<InventoryLocation> update(@PathVariable Long id, @RequestBody InventoryLocationRequest req) {
        return ResponseEntity.ok(service.updateLocation(id, req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteLocation(id);
        return ResponseEntity.noContent().build();
    }
}