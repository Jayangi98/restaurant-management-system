package com.indianvibz.model;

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
@Table(name = "supplier_inventory_item")
public class SupplierInventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "id")
    private Integer id;

    // keep FK column value
    @Basic(optional = false)
    @Column(name = "supplier_id")
    private Integer supplier_id;

    @Basic(optional = false)
    @Column(name = "inventory_item_id")
    private Integer inventory_item_id;

    @Basic(optional = true)
    @Column(name = "buy_price")
    private BigDecimal buy_price;

    @Basic(optional = false)
    @Column(name = "preferred")
    private Boolean preferred;

    @Basic(optional = true)
    @Column(name = "created_at")
    private LocalDateTime created_at;

    /* =========================
       Relationships (read-only via FK columns)
       ========================= */

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "supplier_id", referencedColumnName = "supplier_id",
            insertable = false, updatable = false)
    private Supplier supplier;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "inventory_item_id", referencedColumnName = "inventory_item_id",
            insertable = false, updatable = false)
    private InventoryItem inventory_item;

    // Convenience constructor
    public SupplierInventoryItem(Integer id) {
        this.id = id;
    }
}
