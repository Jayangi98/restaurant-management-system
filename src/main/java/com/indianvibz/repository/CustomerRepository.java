package com.indianvibz.repository;

import com.indianvibz.model.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Integer> {

    @Query("select c from Customer c where " +
            "c.customercode like concat('%',:searchtext,'%') or " +
            "c.full_name like concat('%',:searchtext,'%') or " +
            "trim(c.phone) like concat('%',:searchtext,'%') or " +
            "trim(c.email) like concat('%',:searchtext,'%')")
    Page<Customer> findAll(String searchtext, Pageable pageable);

    @Query("select c from Customer c order by c.customerId desc")
    Page<Customer> findAll(Pageable pageable);


    @Query("select new Customer(c.customerId, c.customercode, c.full_name, c.phone) " +
            "from Customer c where c.customerstatus.id = 1 order by c.customerId desc")
    List<Customer> list();

    @Query("select c from Customer c where c.customerstatus.id = ?1")
    List<Customer> listByStatus(Integer statusId);

    @Query(value = "SELECT concat('C', lpad(substring(max(c.customercode), 2) + 1, 7, '0')) FROM customer c",
            nativeQuery = true)
    String getNextNumber();
}


