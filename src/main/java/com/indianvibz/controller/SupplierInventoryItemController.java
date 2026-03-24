package com.indianvibz.controller;

import com.indianvibz.model.SupplierInventoryItem;
import com.indianvibz.model.User;
import com.indianvibz.repository.SupplierInventoryItemRepository;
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

@RequestMapping(value = "/supplierinventoryitem")
@RestController
public class SupplierInventoryItemController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private SupplierInventoryItemRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<SupplierInventoryItem> list() {
        return dao.list();
    }

    @GetMapping(value = "/bysupplier/{supplierId}", produces = "application/json")
    public List<SupplierInventoryItem> listBySupplier(@PathVariable("supplierId") Integer supplierId) {
        return dao.listBySupplier(supplierId);
    }

    @GetMapping(value = "/byinventory/{inventoryItemId}", produces = "application/json")
    public List<SupplierInventoryItem> listByInventory(@PathVariable("inventoryItemId") Integer inventoryItemId) {
        return dao.listByInventoryItem(inventoryItemId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<SupplierInventoryItem> findAll(@RequestParam("page") int page,
                                               @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIERINVENTORYITEM");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<SupplierInventoryItem> findAll(@RequestParam("page") int page,
                                               @RequestParam("size") int size,
                                               @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIERINVENTORYITEM");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody SupplierInventoryItem sii) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIERINVENTORYITEM");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (sii.getCreated_at() == null) {
                    sii.setCreated_at(LocalDateTime.now());
                }
                if (sii.getPreferred() == null) {
                    sii.setPreferred(false);
                }
                dao.save(sii);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody SupplierInventoryItem sii) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIERINVENTORYITEM");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(sii);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody SupplierInventoryItem sii) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "SUPPLIERINVENTORYITEM");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(sii.getId());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

