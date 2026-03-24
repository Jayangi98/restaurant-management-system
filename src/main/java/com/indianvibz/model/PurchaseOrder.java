package com.indianvibz.model;

import com.indianvibz.model.enums.PurchaseOrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "purchase_order")
public class PurchaseOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "po_id")
    private Long po_id;

    // FK -> supplier (assume supplier table PK is "id")
    @JoinColumn(name = "supplier_id", referencedColumnName = "supplier_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private Supplier supplier_id;

    // FK -> users (assume users table PK is "user_id")
    @JoinColumn(name = "created_by_user_id", referencedColumnName = "user_id")
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    private User created_by_user_id;

    @Basic(optional = false)
    @Column(name = "po_date")
    private LocalDateTime po_date;

    @Basic(optional = false)
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private PurchaseOrderStatus status;

    // quick constructors (optional)
    public PurchaseOrder(Long po_id) {
        this.po_id = po_id;
    }
}

