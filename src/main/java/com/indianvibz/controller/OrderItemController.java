package com.indianvibz.controller;

import com.indianvibz.model.OrderItem;
import com.indianvibz.model.User;
import com.indianvibz.model.enums.OrderLineStatus;
import com.indianvibz.repository.OrderItemRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/orderitem")
@RestController
public class OrderItemController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private OrderItemRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<OrderItem> list() {
        return dao.list();
    }

    @GetMapping(value = "/byorder/{orderId}", produces = "application/json")
    public List<OrderItem> listByOrder(@PathVariable("orderId") Long orderId) {
        return dao.listByOrder(orderId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<OrderItem> findAll(@RequestParam("page") int page,
                                   @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERITEM");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<OrderItem> findAll(@RequestParam("page") int page,
                                   @RequestParam("size") int size,
                                   @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERITEM");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody OrderItem orderItem) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERITEM");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (orderItem.getLine_status() == null) {
                    // default line status
                    orderItem.setLine_status(OrderLineStatus.PREPARING);
                }
                dao.save(orderItem);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody OrderItem orderItem) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERITEM");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(orderItem);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody OrderItem orderItem) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "ORDERITEM");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                OrderItem ext = dao.findById(orderItem.getOrder_item_id()).orElse(null);

                if (ext == null) {
                    return "Delete not Completed: Order item not found";
                }

                // Soft delete
                ext.setLine_status(OrderLineStatus.CANCELLED);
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

