package backend.com.controller;

import backend.com.dto.BinRequest;
import backend.com.entity.Bin;
import backend.com.service.BinService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/bins")
public class BinController {
    private final BinService service;
    public BinController(BinService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<Bin>> getAll(@RequestParam(required = false) Long shelfId) {
        return ResponseEntity.ok(shelfId != null ? service.getByShelf(shelfId) : service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bin> getById(@PathVariable Long id) { return ResponseEntity.ok(service.getById(id)); }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Bin> create(@RequestBody BinRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Bin> update(@PathVariable Long id, @RequestBody BinRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public ResponseEntity<Bin> toggleStatus(@PathVariable Long id) {
        return ResponseEntity.ok(service.toggleStatus(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}