package backend.com.dto;

import lombok.Data;

@Data
public class StockMovementRequest {
    private Long productId;
    private Long binId;      // used for STOCK_IN, STOCK_OUT, ADJUSTMENT
    private Long fromBinId;  // used for TRANSFER
    private Long toBinId;    // used for TRANSFER
    private Integer quantity; // for ADJUSTMENT: signed delta (+/-), otherwise always positive
    private String reference;
}