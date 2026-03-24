package com.indianvibz.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "goods_receipt")
public class GoodsReceipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "grn_id")
    private Long grn_id;

    // FK -> purchase_order.po_id
    @JoinColumn(name = "po_id", referencedColumnName = "po_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private PurchaseOrder po_id;

    // FK -> users.user_id
    @JoinColumn(name = "received_by_user_id", referencedColumnName = "user_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private User received_by_user_id;

    @Basic(optional = false)
    @Column(name = "received_at")
    private LocalDateTime received_at;

    // Optional helper constructors
    public GoodsReceipt(Long grn_id) {
        this.grn_id = grn_id;
    }
}

