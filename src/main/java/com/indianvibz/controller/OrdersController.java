package com.indianvibz.controller;

import com.indianvibz.model.Orders;
import com.indianvibz.model.User;
import com.indianvibz.model.enums.OrderStatus;
import com.indianvibz.repository.OrdersRepository;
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

@RequestMapping(value = "/orders")
@RestController
public class OrdersController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private OrdersRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<Orders> list() {
        return dao.list();
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<Orders> findAll(@RequestParam("page") int page,
                                @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERS");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<Orders> findAll(@RequestParam("page") int page,
                                @RequestParam("size") int size,
                                @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERS");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody Orders orders) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERS");

        if (user != null & priv != null & priv.get("add")) {
            try {
                // default values
                if (orders.getOrder_time() == null) {
                    orders.setOrder_time(LocalDateTime.now());
                }
                if (orders.getStatus() == null) {
                    // change this to your default status (e.g. PENDING / OPEN)
                    orders.setStatus(OrderStatus.PREPARING);
                }
                dao.save(orders);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody Orders orders) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERS");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(orders);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody Orders orders) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERS");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                Orders ext = dao.findById(orders.getOrder_id()).orElse(null);

                if (ext == null) {
                    return "Delete not Completed: Order not found";
                }

                // Soft delete: mark as cancelled (change if you have DELETED)
                ext.setStatus(OrderStatus.CANCELLED);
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

