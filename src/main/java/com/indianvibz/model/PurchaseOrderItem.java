package com.indianvibz.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "purchase_order_item")
public class PurchaseOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "po_item_id")
    private Long po_item_id;

    /* ---------------- Relations ---------------- */

    @JoinColumn(name = "po_id", referencedColumnName = "po_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private PurchaseOrder po_id;

    @JoinColumn(name = "inventory_item_id", referencedColumnName = "inventory_item_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private InventoryItem inventory_item_id;

    /* ---------------- Columns ---------------- */

    @Basic(optional = false)
    @Column(name = "qty", precision = 10, scale = 2)
    private BigDecimal qty;

    @Basic(optional = false)
    @Column(name = "unit_cost", precision = 10, scale = 2)
    private BigDecimal unit_cost;

    /* ---------------- Constructors (Optional helpers) ---------------- */

    public PurchaseOrderItem(PurchaseOrder po, InventoryItem item, BigDecimal qty, BigDecimal unitCost) {
        this.po_id = po;
        this.inventory_item_id = item;
        this.qty = qty;
        this.unit_cost = unitCost;
    }
}

