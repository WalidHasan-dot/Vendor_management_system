package com.vms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vendor_category_mappings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VendorCategoryMapping {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id", nullable = false)
    private Vendor vendor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private VendorCategory category;
}
