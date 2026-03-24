package com.indianvibz.repository;

import com.indianvibz.model.Orders;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrdersRepository extends JpaRepository<Orders, Long> {

    // Search (by table id, customer name, customer phone, taken-by username, notes, status)
    @Query("select o from Orders o where " +
            "cast(o.order_id as string) like concat('%',:searchtext,'%') or " +
            "cast(o.table_id.table_id as string) like concat('%',:searchtext,'%') or " +
            "o.customer_id.full_name like concat('%',:searchtext,'%') or " +
            "o.customer_id.phone like concat('%',:searchtext,'%') or " +
            "o.taken_by_user_id.userName like concat('%',:searchtext,'%') or " +
            "o.notes like concat('%',:searchtext,'%') or " +
            "cast(o.status as string) like concat('%',:searchtext,'%')")
    Page<Orders> findAll(String searchtext, Pageable pageable);

    // Active list (exclude cancelled/deleted if you want)
    @Query("select o from Orders o order by o.order_time desc")
    List<Orders> list();

    @Query("select o from Orders o where o.customer_id.customerId = ?1 order by o.order_time desc")
    List<Orders> listByCustomer(Long customerId);

    @Query("select o from Orders o where o.table_id.table_id = ?1 order by o.order_time desc")
    List<Orders> listByTable(Long tableId);
}
