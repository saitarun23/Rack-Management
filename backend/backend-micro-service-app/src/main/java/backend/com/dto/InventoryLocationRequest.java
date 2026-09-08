package backend.com.dto;

import lombok.Data;

@Data
public class InventoryLocationRequest {
    private Long productId;
    private Long warehouseId;
    private Long rackId;
    private Long shelfId;
    private Long binId;
    private Integer quantity;
}