package com.indianvibz.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ReportUIController {

    @GetMapping("/reports")
    public String reports() {
        return "ui/reports.html";
    }
}


