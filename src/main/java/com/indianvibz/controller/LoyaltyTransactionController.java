package com.indianvibz.controller;

import com.indianvibz.model.LoyaltyTransaction;
import com.indianvibz.model.User;
import com.indianvibz.repository.LoyaltyTransactionRepository;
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

@RequestMapping(value = "/loyaltytransaction")
@RestController
public class LoyaltyTransactionController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private LoyaltyTransactionRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<LoyaltyTransaction> list() {
        return dao.list();
    }

    @GetMapping(value = "/bycustomer/{customerId}", produces = "application/json")
    public List<LoyaltyTransaction> listByCustomer(@PathVariable("customerId") Integer customerId) {
        return dao.listByCustomer(customerId);
    }

    @GetMapping(value = "/byorder/{orderId}", produces = "application/json")
    public List<LoyaltyTransaction> listByOrder(@PathVariable("orderId") Long orderId) {
        return dao.listByOrder(orderId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<LoyaltyTransaction> findAll(@RequestParam("page") int page,
                                            @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYTRANSACTION");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<LoyaltyTransaction> findAll(@RequestParam("page") int page,
                                            @RequestParam("size") int size,
                                            @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYTRANSACTION");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody LoyaltyTransaction loyaltyTransaction) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYTRANSACTION");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (loyaltyTransaction.getCreated_at() == null) {
                    loyaltyTransaction.setCreated_at(LocalDateTime.now());
                }
                dao.save(loyaltyTransaction);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody LoyaltyTransaction loyaltyTransaction) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYTRANSACTION");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(loyaltyTransaction);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody LoyaltyTransaction loyaltyTransaction) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "LOYALTYTRANSACTION");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(loyaltyTransaction.getTxn_id());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

