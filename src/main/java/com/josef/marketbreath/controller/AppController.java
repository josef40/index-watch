package com.josef.marketbreath.controller;

import com.josef.marketbreath.model.PriceRow;
import com.josef.marketbreath.service.AppService;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/prices")
@RequiredArgsConstructor
public class AppController {
    private final AppService service;

    @GetMapping
    public List<PriceRow> prices() {
        return service.getRows();
    }

    @PostMapping("/update")
    public List<PriceRow> update() {
        service.update();
        return service.getRows();
    }
}