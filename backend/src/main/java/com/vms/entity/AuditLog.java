package com.vms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private String action;

    /** Entity type (e.g. VENDOR, PURCHASE_ORDER, INVOICE) */
    private String entity;

    /** ID of the affected entity */
    private String entityId;

    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();

    private String details;
}
