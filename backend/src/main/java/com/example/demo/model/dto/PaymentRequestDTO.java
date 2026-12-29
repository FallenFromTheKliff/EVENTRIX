package com.example.demo.model.dto;

import lombok.Data;
import java.util.List;

@Data
public class PaymentRequestDTO {
    private String paymentMethod;
    private String referenceNumber;
    private String notes;
    private List<Long> cartItemIds;
}