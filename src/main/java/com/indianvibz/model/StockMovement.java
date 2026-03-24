package com.indianvibz.model;

import com.indianvibz.model.enums.StockMovementType;
import com.indianvibz.model.enums.StockReferenceType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "stock_movement")
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "movement_id")
    private Long movement_id;

    @Basic(optional = false)
    @Column(name = "inventory_item_id")
    private Integer inventory_item_id;

    @Enumerated(EnumType.STRING)
    @Basic(optional = false)
    @Column(name = "movement_type")
    private StockMovementType movement_type;

    @Basic(optional = false)
    @Column(name = "qty")
    private BigDecimal qty;

    @Enumerated(EnumType.STRING)
    @Basic(optional = false)
    @Column(name = "ref_type")
    private StockReferenceType ref_type;

    @Basic(optional = false)
    @Column(name = "ref_id")
    private Long ref_id;

    @Basic(optional = false)
    @Column(name = "created_at")
    private LocalDateTime created_at;

    /* =========================
       Relationships
       ========================= */

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(
            name = "inventory_item_id",
            referencedColumnName = "inventory_item_id",
            insertable = false,
            updatable = false
    )
    private InventoryItem inventoryItem;

    /* =========================
       Convenience Constructor
       ========================= */
    public StockMovement(Integer inventory_item_id,
                         StockMovementType movement_type,
                         BigDecimal qty,
                         StockReferenceType ref_type,
                         Long ref_id) {
        this.inventory_item_id = inventory_item_id;
        this.movement_type = movement_type;
        this.qty = qty;
        this.ref_type = ref_type;
        this.ref_id = ref_id;
        this.created_at = LocalDateTime.now();
    }
}

