package backend.com.controller;

import backend.com.dto.RackRequest;
import backend.com.entity.Rack;
import backend.com.service.RackService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/racks")
public class RackController {
    private final RackService service;
    public RackController(RackService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<Rack>> getAll(@RequestParam(required = false) Long zoneId) {
        return ResponseEntity.ok(zoneId != null ? service.getByZone(zoneId) : service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Rack> getById(@PathVariable Long id) { return ResponseEntity.ok(service.getById(id)); }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Rack> create(@RequestBody RackRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Rack> update(@PathVariable Long id, @RequestBody RackRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<Rack> toggleStatus(@PathVariable Long id) {
        return ResponseEntity.ok(service.toggleStatus(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}