package com.vitaezy.common.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class SlugUtilsTest {

    @Test
    @DisplayName("Should convert simple English name to slug")
    void shouldConvertEnglishNameToSlug() {
        String slug = SlugUtils.slugify("John Doe Senior Engineer");
        assertThat(slug).isEqualTo("john-doe-senior-engineer");
    }

    @Test
    @DisplayName("Should remove Vietnamese accents and convert correctly")
    void shouldRemoveVietnameseAccents() {
        String slug = SlugUtils.slugify("Nguyễn Văn Đạt - Kỹ sư Phần mềm");
        assertThat(slug).isEqualTo("nguyen-van-dat-ky-su-phan-mem");
    }

    @Test
    @DisplayName("Should handle special characters and multiple spaces")
    void shouldHandleSpecialCharacters() {
        String slug = SlugUtils.slugify("  *** AI & Full-Stack Developer (2026) !!!  ");
        assertThat(slug).isEqualTo("ai-full-stack-developer-2026");
    }

    @Test
    @DisplayName("Should return empty string for null or empty input")
    void shouldReturnEmptyForNullOrEmpty() {
        assertThat(SlugUtils.slugify(null)).isEmpty();
        assertThat(SlugUtils.slugify("")).isEmpty();
        assertThat(SlugUtils.slugify("   ")).isEmpty();
    }

    @Test
    @DisplayName("Should validate valid and invalid slugs")
    void shouldValidateSlugs() {
        assertThat(SlugUtils.isValidSlug("john-doe")).isTrue();
        assertThat(SlugUtils.isValidSlug("dev-2026-pro")).isTrue();
        assertThat(SlugUtils.isValidSlug("ab")).isFalse(); // too short (<3)
        assertThat(SlugUtils.isValidSlug("-invalid-")).isFalse();
        assertThat(SlugUtils.isValidSlug("invalid slug")).isFalse();
        assertThat(SlugUtils.isValidSlug("INVALID")).isFalse();
    }
}
