package com.indianvibz.repository;

import com.indianvibz.model.OrderItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query("select oi from OrderItem oi where " +
            "cast(oi.order_item_id as string) like concat('%',:searchtext,'%') or " +
            "cast(oi.order_id.order_id as string) like concat('%',:searchtext,'%') or " +
            "oi.menu_item_id.name like concat('%',:searchtext,'%') or " +
            "cast(oi.qty as string) like concat('%',:searchtext,'%') or " +
            "cast(oi.unit_price as string) like concat('%',:searchtext,'%') or " +
            "cast(oi.line_status as string) like concat('%',:searchtext,'%') or " +
            "oi.notes like concat('%',:searchtext,'%')")
    Page<OrderItem> findAll(String searchtext, Pageable pageable);

    @Query("select oi from OrderItem oi where oi.order_id.order_id = ?1")
    List<OrderItem> listByOrder(Long orderId);

    @Query("select oi from OrderItem oi order by oi.order_item_id desc")
    List<OrderItem> list();
}

