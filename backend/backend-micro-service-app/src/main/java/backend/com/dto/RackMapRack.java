package backend.com.dto;

import lombok.Data;
import java.util.List;

@Data
public class RackMapRack {
    private Long id;
    private String rackCode;
    private String rackName;
    private String zoneName;
    private List<RackMapShelf> shelves;
}