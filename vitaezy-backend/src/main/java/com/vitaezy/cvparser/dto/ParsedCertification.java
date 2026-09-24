package com.vitaezy.cvparser.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Parsed representation of a certification entry.
 *
 * @param name   the certification name
 * @param issuer the issuing organization
 * @param date   the date obtained
 * @param url    the url or credential link
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ParsedCertification(
        String name,
        String issuer,
        String date,
        String url
) {
}
