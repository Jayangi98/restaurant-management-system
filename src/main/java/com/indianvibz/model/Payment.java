package com.indianvibz.model;

import com.indianvibz.model.enums.PaymentMethod;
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
@Table(name = "payment")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "payment_id")
    private Long payment_id;

    @Basic(optional = false)
    @Column(name = "bill_id")
    private Long bill_id;

    @Enumerated(EnumType.STRING)
    @Basic(optional = false)
    @Column(name = "method")
    private PaymentMethod method;

    @Basic(optional = false)
    @Column(name = "amount", precision = 10, scale = 2)
    private BigDecimal amount;

    @Basic(optional = true)
    @Column(name = "reference_no", length = 100)
    private String reference_no;

    @Basic(optional = false)
    @Column(name = "paid_at")
    private LocalDateTime paid_at;

    /* =========================
       Relationships
       ========================= */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bill_id", referencedColumnName = "bill_id",
            insertable = false, updatable = false)
    private Bill bill;

    /* =========================
       Convenience constructors
       ========================= */
    public Payment(Long bill_id, PaymentMethod method, BigDecimal amount, String reference_no) {
        this.bill_id = bill_id;
        this.method = method;
        this.amount = amount;
        this.reference_no = reference_no;
        this.paid_at = LocalDateTime.now();
    }
}

