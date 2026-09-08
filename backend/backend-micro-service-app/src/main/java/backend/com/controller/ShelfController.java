package backend.com.controller;

import backend.com.dto.ShelfRequest;
import backend.com.entity.Shelf;
import backend.com.service.ShelfService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/shelves")
public class ShelfController {
    private final ShelfService service;
    public ShelfController(ShelfService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<Shelf>> getAll(@RequestParam(required = false) Long rackId) {
        return ResponseEntity.ok(rackId != null ? service.getByRack(rackId) : service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Shelf> getById(@PathVariable Long id) { return ResponseEntity.ok(service.getById(id)); }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<Shelf> create(@RequestBody ShelfRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Shelf> update(@PathVariable Long id, @RequestBody ShelfRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}