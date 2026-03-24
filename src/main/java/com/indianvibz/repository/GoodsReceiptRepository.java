package com.indianvibz.repository;

import com.indianvibz.model.GoodsReceipt;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface GoodsReceiptRepository extends JpaRepository<GoodsReceipt, Long> {

    @Query("select gr from GoodsReceipt gr where " +
            "cast(gr.grn_id as string) like concat('%',:searchtext,'%') or " +
            "cast(gr.po_id.po_id as string) like concat('%',:searchtext,'%') or " +
            "gr.po_id.supplier_id.supplier_name like concat('%',:searchtext,'%')")
    Page<GoodsReceipt> findAll(String searchtext, Pageable pageable);

    @Query("select gr from GoodsReceipt gr order by gr.grn_id desc")
    List<GoodsReceipt> list();

    @Query("select gr from GoodsReceipt gr where gr.po_id.po_id = ?1 order by gr.grn_id desc")
    List<GoodsReceipt> listByPO(Long poId);
}

