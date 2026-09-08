package backend.com.dto;

import lombok.Data;

import java.util.List;

@Data
public class ProductSearchResult {
    private Long id;
    private String partNumber;
    private String productName;
    private String categoryName;
    private String brand;
    private String vehicleModel;
    private Integer minimumStock;
    private Integer totalStock;
    private String stockStatus; // IN_STOCK, LOW_STOCK, OUT_OF_STOCK
    private List<LocationSummary> locations;
}