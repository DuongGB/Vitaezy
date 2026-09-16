package com.vitaezy.portfolio.entity;

import com.vitaezy.auth.entity.User;
import com.vitaezy.common.entity.BaseAuditEntity;
import com.vitaezy.cvbuilder.entity.Cv;
import io.hypersistence.utils.hibernate.type.json.JsonType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Type;

import java.util.Map;

@Entity
@Table(name = "portfolios")
@Getter
@Setter
public class Portfolio extends BaseAuditEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cv_id", nullable = false)
    private Cv cv;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id")
    private Template template;

    @Column(unique = true, length = 100)
    private String slug;

    @Type(JsonType.class)
    @Column(name = "theme_config", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> themeConfig;

    @Column(name = "is_public", nullable = false)
    private boolean isPublic = false;

    @Column(name = "view_count", nullable = false)
    private int viewCount = 0;
}
