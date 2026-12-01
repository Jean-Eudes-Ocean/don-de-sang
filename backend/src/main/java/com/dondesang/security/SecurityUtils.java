package com.dondesang.security;

import com.dondesang.model.DonorProfile;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Helper centralisé pour empêcher les accès inter-donneurs (anti-IDOR).
 */
@Component
public class SecurityUtils {

    public boolean isStaffOrAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) {
            return false;
        }
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_STAFF".equals(a.getAuthority()) || "ROLE_ADMIN".equals(a.getAuthority()));
    }

    public void assertDonorAccessOrStaff(DonorProfile donor) {
        if (isStaffOrAdmin()) {
            return;
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetailsImpl userDetails)) {
            throw new AccessDeniedException("Authentification requise.");
        }
        if (donor == null || donor.getUser() == null || !donor.getUser().getId().equals(userDetails.getId())) {
            throw new AccessDeniedException("Accès refusé : vous ne pouvez consulter ou modifier que votre propre dossier donneur.");
        }
    }
}
