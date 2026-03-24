package com.indianvibz.repository;

import com.indianvibz.model.Bill;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BillRepository extends JpaRepository<Bill, Long> {

    // Search by bill_id, order_id, totals
    @Query("select b from Bill b where " +
            "cast(b.bill_id as string) like concat('%',:searchtext,'%') or " +
            "cast(b.order_id.order_id as string) like concat('%',:searchtext,'%') or " +
            "cast(b.sub_total as string) like concat('%',:searchtext,'%') or " +
            "cast(b.discount_amount as string) like concat('%',:searchtext,'%') or " +
            "cast(b.tax_amount as string) like concat('%',:searchtext,'%') or " +
            "cast(b.service_charge as string) like concat('%',:searchtext,'%') or " +
            "cast(b.grand_total as string) like concat('%',:searchtext,'%')")
    Page<Bill> findAll(String searchtext, Pageable pageable);

    @Query("select b from Bill b order by b.bill_id desc")
    List<Bill> list();

    @Query("select b from Bill b where b.order_id.order_id = ?1")
    Bill findByOrderId(Long orderId);
}

