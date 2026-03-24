package com.indianvibz.controller;



import com.indianvibz.model.Bill;
import com.indianvibz.model.User;
import com.indianvibz.repository.ReportRepository;
import com.indianvibz.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/report")
public class ReportController {

    @Autowired private ReportRepository reportDao;
    @Autowired private UserService userService;
    @Autowired private PrevilageController previlageController;

    private boolean hasSelectPrivilege(String moduleKey){
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findUserByUserName(auth.getName());
        HashMap<String, Boolean> priv = previlageController.getPrivilages(user, moduleKey);
        return user != null && priv != null && Boolean.TRUE.equals(priv.get("select"));
    }

    // from=2026-01-01  to=2026-01-31
    private LocalDateTime fromStart(String from){
        return LocalDate.parse(from).atStartOfDay();
    }
    private LocalDateTime toExclusive(String to){
        return LocalDate.parse(to).plusDays(1).atStartOfDay(); // < next day 00:00
    }

    @GetMapping("/bill/summary")
    public Map<String,Object> billSummary(@RequestParam String from, @RequestParam String to){
        if(!hasSelectPrivilege("BILL")) return null;

        Object[] row = reportDao.billSummary(fromStart(from), toExclusive(to));
        long count = ((Number) row[0]).longValue();
        BigDecimal total = (BigDecimal) row[1];
        BigDecimal avg = (BigDecimal) row[2];

        Map<String,Object> res = new HashMap<>();
        res.put("count", count);
        res.put("total", total);
        res.put("avg", avg);
        return res;
    }

    @GetMapping("/bill/daily")
    public List<Map<String,Object>> billDaily(@RequestParam String from, @RequestParam String to){
        if(!hasSelectPrivilege("BILL")) return null;

        List<Object[]> rows = reportDao.billDaily(fromStart(from), toExclusive(to));
        List<Map<String,Object>> out = new ArrayList<>();

        for(Object[] r : rows){
            Map<String,Object> m = new HashMap<>();
            m.put("day", String.valueOf(r[0]));                 // yyyy-mm-dd
            m.put("count", ((Number) r[1]).longValue());
            m.put("total", (BigDecimal) r[2]);
            out.add(m);
        }
        return out;
    }

    @GetMapping("/bill/list")
    public List<Bill> billList(@RequestParam String from, @RequestParam String to){
        if(!hasSelectPrivilege("BILL")) return null;
        return reportDao.billList(fromStart(from), toExclusive(to));
    }
}


