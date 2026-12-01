package com.dondesang.service;

import com.dondesang.dto.DonorSummaryDto;
import com.dondesang.model.BloodGroup;
import com.dondesang.model.DonorProfile;
import com.dondesang.model.User;
import com.dondesang.repository.DonorProfileRepository;
import com.dondesang.repository.UserRepository;
import com.dondesang.security.SecurityUtils;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DonorService {

    private final DonorProfileRepository donorProfileRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    public DonorService(DonorProfileRepository donorProfileRepository,
                        UserRepository userRepository,
                        SecurityUtils securityUtils) {
        this.donorProfileRepository = donorProfileRepository;
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
    }

    public DonorProfile getProfileByUserId(Long userId) {
        DonorProfile profile = donorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new EntityNotFoundException("Profil donneur introuvable"));
        securityUtils.assertDonorAccessOrStaff(profile);
        return profile;
    }

    public DonorProfile getProfileByUserEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur introuvable"));
        DonorProfile profile = donorProfileRepository.findByUser(user)
                .orElseThrow(() -> new EntityNotFoundException("Profil donneur introuvable"));
        securityUtils.assertDonorAccessOrStaff(profile);
        return profile;
    }

    public DonorProfile getProfileById(Long id) {
        DonorProfile profile = donorProfileRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Donneur introuvable"));
        securityUtils.assertDonorAccessOrStaff(profile);
        return profile;
    }

    public List<DonorSummaryDto> getAllDonorsSummary() {
        return donorProfileRepository.findAll().stream()
                .map(p -> new DonorSummaryDto(
                        p.getId(),
                        p.getUser().getFirstName() + " " + p.getUser().getLastName(),
                        p.getUser().getEmail(),
                        p.getBloodGroup() != null ? p.getBloodGroup().getLabel() : "Non déterminé",
                        p.getDonorCardNumber(),
                        p.getTotalDonations(),
                        p.getLastDonationDate(),
                        p.getNextEligibleDate()
                ))
                .collect(Collectors.toList());
    }

    public Map<String, Object> getDonorDashboardInfo(Long donorId) {
        DonorProfile profile = getProfileById(donorId);
        Map<String, Object> info = new HashMap<>();

        info.put("donorId", profile.getId());
        info.put("fullName", profile.getUser().getFirstName() + " " + profile.getUser().getLastName());
        info.put("email", profile.getUser().getEmail());
        info.put("phone", profile.getUser().getPhone());
        info.put("bloodGroup", profile.getBloodGroup() != null ? profile.getBloodGroup().getLabel() : "Non déterminé");
        info.put("donorCardNumber", profile.getDonorCardNumber());
        info.put("qrCodeToken", profile.getQrCodeToken());
        info.put("totalDonations", profile.getTotalDonations());
        info.put("livesSavedEstimate", profile.getTotalDonations() * 3); // 1 don peut sauver jusqu'à 3 vies
        info.put("lastDonationDate", profile.getLastDonationDate());
        info.put("nextEligibleDate", profile.getNextEligibleDate());

        // Calcul du compte à rebours avant le prochain don autorisé
        LocalDate today = LocalDate.now();
        boolean isEligible = true;
        long daysRemaining = 0;

        if (profile.getNextEligibleDate() != null && profile.getNextEligibleDate().isAfter(today)) {
            isEligible = false;
            daysRemaining = ChronoUnit.DAYS.between(today, profile.getNextEligibleDate());
        }

        info.put("isEligible", isEligible);
        info.put("daysUntilNextDonation", daysRemaining);

        // Badge du donneur
        String badge = "Nouveau Donneur";
        if (profile.getTotalDonations() >= 15) {
            badge = "Donneur Émérite (Or)";
        } else if (profile.getTotalDonations() >= 8) {
            badge = "Donneur Fidèle (Argent)";
        } else if (profile.getTotalDonations() >= 3) {
            badge = "Donneur Régulier (Bronze)";
        }
        info.put("donorBadge", badge);

        return info;
    }

    @Transactional
    public DonorProfile updateBloodGroup(Long donorId, String bloodGroupLabel) {
        DonorProfile profile = getProfileById(donorId);
        BloodGroup bg = BloodGroup.fromLabel(bloodGroupLabel);
        if (bg != null) {
            profile.setBloodGroup(bg);
            return donorProfileRepository.save(profile);
        }
        throw new IllegalArgumentException("Groupe sanguin invalide: " + bloodGroupLabel);
    }
}
