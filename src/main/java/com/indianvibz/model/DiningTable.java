package com.indianvibz.model;

import com.indianvibz.model.enums.DiningTableStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "dining_table")
public class DiningTable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Basic(optional = false)
    @Column(name = "table_id")
    private Integer table_id;

    @Basic(optional = false)
    @Column(name = "table_no", length = 20)
    private String table_no;

    @Basic(optional = false)
    @Column(name = "capacity")
    private Integer capacity;

    @Enumerated(EnumType.STRING)
    @Basic(optional = false)
    @Column(name = "status")
    private DiningTableStatus status;

    @Basic(optional = false)
    @Column(name = "created_at")
    private LocalDateTime created_at;

    @Basic(optional = true)
    @Column(name = "updated_at")
    private LocalDateTime updated_at;

    /* -------- Helper Constructors -------- */

    public DiningTable(Integer table_id, String table_no) {
        this.table_id = table_id;
        this.table_no = table_no;
    }
}

