package com.vitaezy.common.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Utility class for converting text and names into SEO-friendly, URL-safe slugs,
 * with comprehensive support for Vietnamese accents and diacritical marks.
 */
public final class SlugUtils {

    private static final Pattern DIACRITICAL_MARKS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9]+");
    private static final Pattern MULTI_HYPHEN = Pattern.compile("-+");
    private static final Pattern LEADING_TRAILING_HYPHEN = Pattern.compile("^-+|-+$");
    private static final Pattern VALID_SLUG_FORMAT = Pattern.compile("^[a-z0-9]+(?:-[a-z0-9]+)*$");

    private SlugUtils() {
        // Utility class
    }

    /**
     * Converts an arbitrary string into a clean, normalized, URL-safe slug.
     *
     * @param input Raw string (e.g., "Nguyễn Văn A - CV 2026")
     * @return URL slug (e.g., "nguyen-van-a-cv-2026")
     */
    public static String slugify(String input) {
        if (input == null || input.isBlank()) {
            return "";
        }

        // 1. Replace specific Vietnamese characters that Normalizer may miss
        String text = input
                .replace("đ", "d")
                .replace("Đ", "D")
                .replace("đ", "d")
                .replace("–", "-")
                .replace("—", "-");

        // 2. Normalize unicode diacritics (NFD decomposition) and remove accent marks
        String normalized = Normalizer.normalize(text, Normalizer.Form.NFD);
        String withoutAccents = DIACRITICAL_MARKS.matcher(normalized).replaceAll("");

        // 3. Convert to lowercase with ROOT locale
        String lower = withoutAccents.toLowerCase(Locale.ROOT);

        // 4. Replace non-alphanumerics with hyphens
        String hyphenated = NON_ALPHANUMERIC.matcher(lower).replaceAll("-");

        // 5. Collapse consecutive hyphens
        String collapsed = MULTI_HYPHEN.matcher(hyphenated).replaceAll("-");

        // 6. Strip leading and trailing hyphens
        String trimmed = LEADING_TRAILING_HYPHEN.matcher(collapsed).replaceAll("");

        // 7. Truncate if exceeds max length (80 chars) without trailing hyphen
        if (trimmed.length() > 80) {
            trimmed = trimmed.substring(0, 80);
            trimmed = LEADING_TRAILING_HYPHEN.matcher(trimmed).replaceAll("");
        }

        return trimmed;
    }

    /**
     * Checks if a string conforms to a valid slug pattern.
     *
     * @param slug The slug candidate
     * @return true if valid, false otherwise
     */
    public static boolean isValidSlug(String slug) {
        if (slug == null || slug.length() < 3 || slug.length() > 100) {
            return false;
        }
        return VALID_SLUG_FORMAT.matcher(slug).matches();
    }
}
