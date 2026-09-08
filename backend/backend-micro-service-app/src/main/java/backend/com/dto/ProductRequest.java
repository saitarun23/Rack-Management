package backend.com.dto;

import lombok.Data;

@Data
public class ProductRequest {
    private String partNumber;
    private String productName;
    private Long categoryId;
    private String brand;
    private String vehicleModel;
    private String description;
    private String unit;
    private Integer minimumStock;
    private String status;
}