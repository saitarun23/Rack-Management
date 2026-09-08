package backend.com.service;

import backend.com.dto.LocationSummary;
import backend.com.dto.ProductSearchResult;
import backend.com.entity.Product;
import backend.com.repository.InventoryLocationRepository;
import backend.com.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class SearchService {

    private final ProductRepository productRepository;
    private final InventoryLocationRepository locationRepository;

    public SearchService(ProductRepository productRepository, InventoryLocationRepository locationRepository) {
        this.productRepository = productRepository;
        this.locationRepository = locationRepository;
    }

    public List<ProductSearchResult> search(String query, Long categoryId, String brand,
                                             String vehicleModel, Long rackId, String stockStatus) {

        List<Product> products = productRepository.searchProducts(query, categoryId, brand, vehicleModel, rackId);
        if (products.isEmpty()) return List.of();

        List<Long> productIds = products.stream().map(Product::getId).collect(Collectors.toList());
        List<Object[]> rows = locationRepository.findLocationRowsForProducts(productIds);

        // Group raw location rows by product id
        Map<Long, List<LocationSummary>> locationsByProduct = new HashMap<>();
        Map<Long, Integer> totalStockByProduct = new HashMap<>();

        for (Object[] row : rows) {
            Long productId = (Long) row[0];
            LocationSummary loc = new LocationSummary((String) row[1], (String) row[2], (String) row[3], (Integer) row[4]);
            locationsByProduct.computeIfAbsent(productId, k -> new ArrayList<>()).add(loc);
            totalStockByProduct.merge(productId, (Integer) row[4], Integer::sum);
        }

        List<ProductSearchResult> results = new ArrayList<>();
        for (Product p : products) {
            int total = totalStockByProduct.getOrDefault(p.getId(), 0);
            String status = total == 0 ? "OUT_OF_STOCK" : (total < p.getMinimumStock() ? "LOW_STOCK" : "IN_STOCK");

            if (stockStatus != null && !stockStatus.isBlank() && !stockStatus.equalsIgnoreCase(status)) {
                continue; // filter applied after computing total, since it depends on summed quantity
            }

            ProductSearchResult result = new ProductSearchResult();
            result.setId(p.getId());
            result.setPartNumber(p.getPartNumber());
            result.setProductName(p.getProductName());
            result.setCategoryName(p.getCategory() != null ? p.getCategory().getCategoryName() : null);
            result.setBrand(p.getBrand());
            result.setVehicleModel(p.getVehicleModel());
            result.setMinimumStock(p.getMinimumStock());
            result.setTotalStock(total);
            result.setStockStatus(status);
            result.setLocations(locationsByProduct.getOrDefault(p.getId(), List.of()));

            results.add(result);
        }

        return results;
    }
}