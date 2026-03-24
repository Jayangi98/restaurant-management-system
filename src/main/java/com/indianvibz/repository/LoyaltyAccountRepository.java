package com.indianvibz.repository;

import com.indianvibz.model.LoyaltyAccount;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface LoyaltyAccountRepository extends JpaRepository<LoyaltyAccount, Integer> {

    @Query("select la from LoyaltyAccount la where " +
            "cast(la.customer_id as string) like concat('%',:searchtext,'%') or " +
            "cast(la.points_balance as string) like concat('%',:searchtext,'%') or " +
            "la.customer.full_name like concat('%',:searchtext,'%') or " +
            "la.customer.phone like concat('%',:searchtext,'%') or " +
            "la.customer.customercode like concat('%',:searchtext,'%')")
    Page<LoyaltyAccount> findAll(String searchtext, Pageable pageable);

    @Query("select la from LoyaltyAccount la order by la.points_balance desc")
    List<LoyaltyAccount> list();
}

