package com.example.demo.model.Events;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Data
@Entity
public class TicketType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "event_id")
    private Event event;

    private String name;

    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    private int availableQuantity;

    @JsonIgnore
    @Column(name = "total_quantity", columnDefinition = "integer default 0")
    private int totalQuantity;

    private String description;

}