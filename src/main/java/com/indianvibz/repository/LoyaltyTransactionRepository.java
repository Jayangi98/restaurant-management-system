package com.indianvibz.repository;

import com.indianvibz.model.LoyaltyTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface LoyaltyTransactionRepository extends JpaRepository<LoyaltyTransaction, Long> {

    @Query("select lt from LoyaltyTransaction lt where " +
            "cast(lt.txn_id as string) like concat('%',:searchtext,'%') or " +
            "cast(lt.customer_id as string) like concat('%',:searchtext,'%') or " +
            "cast(lt.order_id as string) like concat('%',:searchtext,'%') or " +
            "cast(lt.txn_type as string) like concat('%',:searchtext,'%') or " +
            "cast(lt.points as string) like concat('%',:searchtext,'%') or " +
            "lt.reason like concat('%',:searchtext,'%') or " +
            "lt.customer.full_name like concat('%',:searchtext,'%') or " +
            "lt.customer.phone like concat('%',:searchtext,'%')")
    Page<LoyaltyTransaction> findAll(String searchtext, Pageable pageable);

    @Query("select lt from LoyaltyTransaction lt order by lt.txn_id desc")
    List<LoyaltyTransaction> list();

    @Query("select lt from LoyaltyTransaction lt where lt.customer_id = ?1 order by lt.txn_id desc")
    List<LoyaltyTransaction> listByCustomer(Integer customerId);

    @Query("select lt from LoyaltyTransaction lt where lt.order_id = ?1 order by lt.txn_id desc")
    List<LoyaltyTransaction> listByOrder(Long orderId);
}
