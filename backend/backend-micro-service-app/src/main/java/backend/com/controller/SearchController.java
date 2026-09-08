package backend.com.controller;

import backend.com.dto.ProductSearchResult;
import backend.com.service.SearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final SearchService searchService;

    public SearchController(SearchService searchService) {
        this.searchService = searchService;
    }

    @GetMapping("/products")
    public ResponseEntity<List<ProductSearchResult>> searchProducts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String vehicleModel,
            @RequestParam(required = false) Long rackId,
            @RequestParam(required = false) String stockStatus) {

        return ResponseEntity.ok(searchService.search(query, categoryId, brand, vehicleModel, rackId, stockStatus));
    }
}