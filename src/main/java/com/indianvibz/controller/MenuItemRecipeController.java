package com.indianvibz.controller;

import com.indianvibz.model.MenuItemRecipe;
import com.indianvibz.model.User;
import com.indianvibz.repository.MenuItemRecipeRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/menuitemrecipe")
@RestController
public class MenuItemRecipeController {

    @Autowired
    private UserService userService;

    @Autowired
    private PrevilageController previlagecontroller;

    @Autowired
    private MenuItemRecipeRepository dao;

    @GetMapping(value = "/list", produces = "application/json")
    public List<MenuItemRecipe> list() {
        return dao.list();
    }

    @GetMapping(value = "/bymenuitem/{menuItemId}", produces = "application/json")
    public List<MenuItemRecipe> listByMenuItem(@PathVariable("menuItemId") Integer  menuItemId) {
        return dao.listByMenuItem(menuItemId);
    }

    @GetMapping(value = "/byinventoryitem/{inventoryItemId}", produces = "application/json")
    public List<MenuItemRecipe> listByInventoryItem(@PathVariable("inventoryItemId") Long inventoryItemId) {
        return dao.listByInventoryItem(inventoryItemId);
    }

    @GetMapping(value = "/findAll", params = {"page", "size"}, produces = "application/JSON")
    public Page<MenuItemRecipe> findAll(@RequestParam("page") int page,
                                        @RequestParam("size") int size) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "MENUITEMRECIPE");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @GetMapping(value = "/findAll", params = {"page", "size", "searchtext"}, produces = "application/JSON")
    public Page<MenuItemRecipe> findAll(@RequestParam("page") int page,
                                        @RequestParam("size") int size,
                                        @RequestParam("searchtext") String searchtext) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "MENUITEMRECIPE");

        if (user != null & priv != null & priv.get("select")) {
            return dao.findAll(searchtext, PageRequest.of(page, size));
        } else {
            return null;
        }
    }

    @PostMapping
    public String insert(@RequestBody MenuItemRecipe menuItemRecipe) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "MENUITEMRECIPE");

        if (user != null & priv != null & priv.get("add")) {
            try {
                dao.save(menuItemRecipe);
                return "0";
            } catch (Exception ex) {
                return "Save not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to Insert....";
        }
    }

    @PutMapping
    public String update(@RequestBody MenuItemRecipe menuItemRecipe) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "MENUITEMRECIPE");

        if (user != null & priv != null & priv.get("update")) {
            try {
                dao.save(menuItemRecipe);
                return "0";
            } catch (Exception ex) {
                return "Update not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage to update....";
        }
    }

    @DeleteMapping
    public String delete(@RequestBody MenuItemRecipe menuItemRecipe) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlagecontroller.getPrivilages(user, "MENUITEMRECIPE");

        if (user != null & priv != null & priv.get("delete")) {
            try {
                dao.deleteById(menuItemRecipe.getRecipe_id());
                return "0";
            } catch (Exception ex) {
                return "Delete not Completed " + ex.getMessage();
            }
        } else {
            return "Youn don't have privilage for delete....";
        }
    }
}

