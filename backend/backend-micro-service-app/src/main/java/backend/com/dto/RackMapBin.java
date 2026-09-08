package backend.com.dto;

import lombok.Data;
import java.util.List;

@Data
public class RackMapBin {
    private Long id;
    private String binCode;
    private Integer capacity;
    private Integer totalQuantity;
    private Integer productCount;
}