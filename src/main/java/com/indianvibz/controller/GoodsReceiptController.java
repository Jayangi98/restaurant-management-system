package com.indianvibz.controller;

import com.indianvibz.model.GoodsReceipt;
import com.indianvibz.model.User;
import com.indianvibz.repository.GoodsReceiptRepository;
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

@RequestMapping(value = "/goodsreceipt")
@RestController
public class GoodsReceiptController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private GoodsReceiptRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<GoodsReceipt> list() {
        return dao.list();
    }

    @GetMapping(value = "/bypo/{poId}", produces = "application/json")
    public List<GoodsReceipt> listByPO(@PathVariable("poId") Long poId) {
        return dao.listByPO(poId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<GoodsReceipt> findAll(@RequestParam("page") int page,
                                      @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "GOODSRECEIPT");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<GoodsReceipt> findAll(@RequestParam("page") int page,
                                      @RequestParam("size") int size,
                                      @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "GOODSRECEIPT");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody GoodsReceipt gr) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "GOODSRECEIPT");

        if (user != null & priv != null & priv.get("add")) {
            try {
                if (gr.getReceived_at() == null) {
                    gr.setReceived_at(LocalDateTime.now());
                }
                dao.save(gr);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody GoodsReceipt gr) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "GOODSRECEIPT");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(gr);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody GoodsReceipt gr) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "GOODSRECEIPT");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(gr.getGrn_id());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

