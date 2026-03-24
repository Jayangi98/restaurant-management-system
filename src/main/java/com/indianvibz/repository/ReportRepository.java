package com.indianvibz.repository;

import com.indianvibz.model.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ReportRepository extends JpaRepository<Bill, Long> {

    // ✅ summary (count, sum, avg)
    @Query("select count(b), coalesce(sum(b.grand_total),0), coalesce(avg(b.grand_total),0) " +
            "from Bill b " +
            "where b.created_at >= :from and b.created_at < :toEx")
    Object[] billSummary(@Param("from") LocalDateTime from,
                         @Param("toEx") LocalDateTime toEx);

    // ✅ daily totals
    @Query("select function('date', b.created_at), count(b), coalesce(sum(b.grand_total),0) " +
            "from Bill b " +
            "where b.created_at >= :from and b.created_at < :toEx " +
            "group by function('date', b.created_at) " +
            "order by function('date', b.created_at)")
    List<Object[]> billDaily(@Param("from") LocalDateTime from,
                             @Param("toEx") LocalDateTime toEx);

    // ✅ bill list in range
    @Query("select b from Bill b " +
            "where b.created_at >= :from and b.created_at < :toEx " +
            "order by b.bill_id desc")
    List<Bill> billList(@Param("from") LocalDateTime from,
                        @Param("toEx") LocalDateTime toEx);
}

