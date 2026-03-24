package com.indianvibz.repository;

import com.indianvibz.model.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("select p from Payment p where " +
            "cast(p.payment_id as string) like concat('%',:searchtext,'%') or " +
            "cast(p.bill_id as string) like concat('%',:searchtext,'%') or " +
            "cast(p.method as string) like concat('%',:searchtext,'%') or " +
            "cast(p.amount as string) like concat('%',:searchtext,'%') or " +
            "p.reference_no like concat('%',:searchtext,'%')")
    Page<Payment> findAll(String searchtext, Pageable pageable);

    @Query("select p from Payment p order by p.payment_id desc")
    List<Payment> list();

    @Query("select p from Payment p where p.bill_id = ?1 order by p.payment_id desc")
    List<Payment> listByBillId(Long billId);
}
