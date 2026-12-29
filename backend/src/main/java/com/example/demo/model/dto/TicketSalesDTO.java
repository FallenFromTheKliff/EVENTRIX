package com.example.demo.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TicketSalesDTO {
    private String name;
    private int total;
    private long sold;
}