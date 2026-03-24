package com.indianvibz.controller;

import com.indianvibz.model.InventoryItem;
import com.indianvibz.model.User;
import com.indianvibz.repository.InventoryItemRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;

@RequestMapping(value = "/inventoryitem")
@RestController
public class InventoryItemController {

    @Autowired private InventoryItemRepository dao;
    @Autowired private UserService userService;
    @Autowired private PrevilageController previlageController;

    // ✅ For dropdowns
    @GetMapping(value = "/listBasic", produces = "application/json")
    public List<InventoryItem> listBasic() {
        return dao.listBasic();
    }

    // ✅ Get all with pagination
    @GetMapping(value = "/findAll", params = {"page","size"}, produces = "application/json")
    public Page<InventoryItem> findAll(@RequestParam("page") int page, @RequestParam("size") int size){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"INVENTORYITEM");

        if(user != null && priv != null && priv.get("select")){
            return dao.findAll(PageRequest.of(page,size));
        }
        return null;
    }

    // ✅ Search with pagination
    @GetMapping(value = "/findAll", params = {"page","size","searchtext"}, produces = "application/json")
    public Page<InventoryItem> findAll(@RequestParam("page") int page,
                                       @RequestParam("size") int size,
                                       @RequestParam("searchtext") String searchtext){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"INVENTORYITEM");

        if(user != null && priv != null && priv.get("select")){
            return dao.findAll(searchtext, PageRequest.of(page,size));
        }
        return null;
    }

    // ✅ Insert
    @PostMapping
    public String insert(@RequestBody InventoryItem item){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"INVENTORYITEM");

        if(user != null && priv != null && priv.get("add")){
            try{
                InventoryItem exist = dao.findByName(item.getItem_name());
                if(exist != null) return "Error : Item already exists";

                dao.save(item);
                return "0";
            }catch(Exception ex){
                return "Save not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Insert";
    }

    // ✅ Update
    @PutMapping
    public String update(@RequestBody InventoryItem item){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"INVENTORYITEM");

        if(user != null && priv != null && priv.get("update")){
            try{
                dao.save(item);
                return "0";
            }catch(Exception ex){
                return "Update not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Update";
    }

    // ✅ Hard delete (no isActive field in your model)
    @DeleteMapping
    public String delete(@RequestBody InventoryItem item){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String,Boolean> priv = previlageController.getPrivilages(user,"INVENTORYITEM");

        if(user != null && priv != null && priv.get("delete")){
            try{
                dao.deleteById(item.getInventory_item_id());
                return "0";
            }catch(Exception ex){
                return "Delete not Completed : " + ex.getMessage();
            }
        }
        return "You don't have privilege to Delete";
    }
}

