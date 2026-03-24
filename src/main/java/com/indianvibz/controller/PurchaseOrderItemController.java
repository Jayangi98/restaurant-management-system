package com.indianvibz.controller;

import com.indianvibz.model.PurchaseOrderItem;
import com.indianvibz.model.User;
import com.indianvibz.repository.PurchaseOrderItemRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/purchaseorderitem")
@RestController
public class PurchaseOrderItemController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private PurchaseOrderItemRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<PurchaseOrderItem> list() {
        return dao.list();
    }

    @GetMapping(value = "/bypo/{poId}", produces = "application/json")
    public List<PurchaseOrderItem> listByPO(@PathVariable("poId") Long poId) {
        return dao.listByPO(poId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<PurchaseOrderItem> findAll(@RequestParam("page") int page,
                                           @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDERITEM");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<PurchaseOrderItem> findAll(@RequestParam("page") int page,
                                           @RequestParam("size") int size,
                                           @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDERITEM");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody PurchaseOrderItem poi) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDERITEM");

        if (user != null & priv != null & priv.get("add")) {
            try {
                dao.save(poi);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody PurchaseOrderItem poi) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDERITEM");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(poi);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody PurchaseOrderItem poi) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "PURCHASEORDERITEM");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(poi.getPo_item_id());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

