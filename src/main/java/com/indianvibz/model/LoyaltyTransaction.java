package com.indianvibz.model;

import com.indianvibz.model.enums.LoyaltyTransactionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "loyalty_transaction")
public class LoyaltyTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "txn_id")
    private Long txn_id;

    @Basic(optional = false)
    @Column(name = "customer_id")
    private Integer customer_id;

    @Basic(optional = true)
    @Column(name = "order_id")
    private Long order_id;

    @Enumerated(EnumType.STRING)
    @Basic(optional = false)
    @Column(name = "txn_type")
    private LoyaltyTransactionType txn_type;

    @Basic(optional = false)
    @Column(name = "points")
    private Integer points;

    @Basic(optional = true)
    @Column(name = "reason")
    private String reason;

    @Basic(optional = false)
    @Column(name = "created_at")
    private LocalDateTime created_at;

    /* =========================
       Relationships
       ========================= */

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", referencedColumnName = "customer_id",
            insertable = false, updatable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "order_id", referencedColumnName = "order_id",
            insertable = false, updatable = false)
    private Orders order;

    /* =========================
       Convenience constructors
       ========================= */

    public LoyaltyTransaction(Integer customer_id,
                              LoyaltyTransactionType txn_type,
                              Integer points,
                              String reason) {
        this.customer_id = customer_id;
        this.txn_type = txn_type;
        this.points = points;
        this.reason = reason;
        this.created_at = LocalDateTime.now();
    }
}
