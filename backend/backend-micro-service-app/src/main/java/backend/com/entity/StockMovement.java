package backend.com.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "stock_movements")
@Data
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Enumerated(EnumType.STRING)
    @Column(name = "movement_type", nullable = false)
    private MovementType movementType;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "from_location", length = 100)
    private String fromLocation; // e.g. "C01-02-04" (rack-shelf-bin), null for pure STOCK_IN

    @Column(name = "to_location", length = 100)
    private String toLocation; // null for pure STOCK_OUT

    @Column(length = 150)
    private String reference;

    @Column(name = "performed_by", length = 100)
    private String performedBy;

    @Column(name = "created_at", updatable = false, insertable = false)
    private LocalDateTime createdAt;

    public enum MovementType { STOCK_IN, STOCK_OUT, TRANSFER, ADJUSTMENT }
}