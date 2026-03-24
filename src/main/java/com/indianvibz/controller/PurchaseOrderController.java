package com.indianvibz.controller;

import com.indianvibz.model.PurchaseOrder;
import com.indianvibz.model.User;
import com.indianvibz.model.enums.PurchaseOrderStatus;
import com.indianvibz.repository.PurchaseOrderRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/purchaseorder")
@RestController
public class PurchaseOrderController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private PurchaseOrderRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<PurchaseOrder> list() {
        return dao.list();
    }

    @GetMapping(value = "/bysupplier/{supplierId}", produces = "application/json")
    public List<PurchaseOrder> listBySupplier(@PathVariable("supplierId") Integer supplierId) {
        return dao.listBySupplier(supplierId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<PurchaseOrder> findAll(@RequestParam("page") int page,
                                       @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDER");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<PurchaseOrder> findAll(@RequestParam("page") int page,
                                       @RequestParam("size") int size,
                                       @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDER");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody PurchaseOrder po){
        try{
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            User u = userService.findUserByUserName(auth.getName());

            po.setCreated_by_user_id(u);
            po.setPo_date(LocalDateTime.now());
            if(po.getStatus()==null) po.setStatus(PurchaseOrderStatus.NEW);

            dao.save(po);
            return "0";
        }catch(Exception ex){
            ex.printStackTrace();
            return "Save not Completed : " + ex.getMessage();
        }
    }



    @PutMapping
    public String update(@RequestBody PurchaseOrder po) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDER");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(po);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody PurchaseOrder po) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDER");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                PurchaseOrder ext = dao.findById(po.getPo_id()).orElse(null);
                if (ext == null) {
                    return "Delete not Completed: Purchase Order not found";
                }


                ext.setStatus(PurchaseOrderStatus.CANCELLED);
                dao.save(ext);

                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

