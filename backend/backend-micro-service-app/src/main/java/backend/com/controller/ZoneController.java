package backend.com.controller;

import backend.com.dto.ZoneRequest;
import backend.com.entity.Zone;
import backend.com.service.ZoneService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/zones")
public class ZoneController {
    private final ZoneService service;
    public ZoneController(ZoneService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<Zone>> getAll(@RequestParam(required = false) Long warehouseId) {
        return ResponseEntity.ok(warehouseId != null ? service.getByWarehouse(warehouseId) : service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Zone> getById(@PathVariable Long id) { return ResponseEntity.ok(service.getById(id)); }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Zone> create(@RequestBody ZoneRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Zone> update(@PathVariable Long id, @RequestBody ZoneRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}