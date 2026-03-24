package com.indianvibz.model;

import com.indianvibz.model.enums.ReservationStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "reservation")
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "reservation_id")
    private Integer reservation_id;

    @Basic(optional = false)
    @Column(name = "table_id")
    private Integer table_id;

    @Basic(optional = false)
    @Column(name = "customer_id")
    private Integer customer_id;

    @Basic(optional = false)
    @Column(name = "reserved_at")
    private LocalDateTime reserved_at;

    @Basic(optional = false)
    @Column(name = "party_size")
    private Integer party_size;

    @Enumerated(EnumType.STRING)
    @Basic(optional = false)
    @Column(name = "status")
    private ReservationStatus status;

    @Basic(optional = true)
    @Column(name = "notes", length = 255)
    private String notes;

    @Basic(optional = false)
    @Column(name = "created_at")
    private LocalDateTime created_at;

    /* =========================
       Relationships
       ========================= */

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "table_id", referencedColumnName = "table_id",
            insertable = false, updatable = false)
    private DiningTable diningTable;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", referencedColumnName = "customer_id",
            insertable = false, updatable = false)
    private Customer customer;

    /* =========================
       Convenience Constructor
       ========================= */
    public Reservation(Integer table_id, Integer customer_id,
                       LocalDateTime reserved_at, Integer party_size) {
        this.table_id = table_id;
        this.customer_id = customer_id;
        this.reserved_at = reserved_at;
        this.party_size = party_size;
        this.status = ReservationStatus.BOOKED;
        this.created_at = LocalDateTime.now();
    }
}

