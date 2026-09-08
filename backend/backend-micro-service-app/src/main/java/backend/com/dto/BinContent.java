package backend.com.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class BinContent {
    private Long productId;
    private String partNumber;
    private String productName;
    private Integer quantity;
}