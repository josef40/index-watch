package com.josef.indexwatch.controller;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import com.josef.indexwatch.model.PriceRow;
import com.josef.indexwatch.service.AppService;

import java.util.List;

@RestController
@RequestMapping("/prices")
@RequiredArgsConstructor
public class indexwatch {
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