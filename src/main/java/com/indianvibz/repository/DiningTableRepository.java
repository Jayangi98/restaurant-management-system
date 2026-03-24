package com.indianvibz.repository;

import com.indianvibz.model.DiningTable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DiningTableRepository extends JpaRepository<DiningTable, Integer> {

    @Query("select dt from DiningTable dt where " +
            "dt.table_no like concat('%',:searchtext,'%') or " +
            "cast(dt.capacity as string) like concat('%',:searchtext,'%') or " +
            "cast(dt.status as string) like concat('%',:searchtext,'%')")
    Page<DiningTable> findAll(String searchtext, Pageable pageable);

    // for dropdowns etc (uses your helper constructor)
    @Query("select new DiningTable(dt.table_id, dt.table_no) from DiningTable dt order by dt.table_id desc")
    List<DiningTable> list();
}
