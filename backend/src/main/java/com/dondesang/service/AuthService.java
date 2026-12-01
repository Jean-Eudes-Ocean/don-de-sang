package com.dondesang.service;

import com.dondesang.dto.AuthRequest;
import com.dondesang.dto.AuthResponse;
import com.dondesang.dto.RegisterRequest;
import com.dondesang.model.BloodGroup;
import com.dondesang.model.DonorProfile;
import com.dondesang.model.Role;
import com.dondesang.model.User;
import com.dondesang.repository.DonorProfileRepository;
import com.dondesang.repository.UserRepository;
import com.dondesang.security.JwtUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public AuthService(AuthenticationManager authenticationManager, UserRepository userRepository,
                       DonorProfileRepository donorProfileRepository, PasswordEncoder passwordEncoder,
                       JwtUtils jwtUtils) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
    }

    public AuthResponse authenticateUser(AuthRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        Long donorProfileId = null;
        String bloodGroup = null;
        String donorCardNumber = null;

        if (user.getRole() == Role.ROLE_DONOR) {
            DonorProfile profile = donorProfileRepository.findByUser(user).orElse(null);
            if (profile != null) {
                donorProfileId = profile.getId();
                bloodGroup = profile.getBloodGroup() != null ? profile.getBloodGroup().getLabel() : "Non déterminé";
                donorCardNumber = profile.getDonorCardNumber();
            }
        }

        return new AuthResponse(jwt, user.getId(), user.getEmail(), user.getRole().name(),
                user.getFirstName(), user.getLastName(), donorProfileId, bloodGroup, donorCardNumber);
    }

    @Transactional
    public AuthResponse registerDonor(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new IllegalArgumentException("Cet email est déjà utilisé.");
        }

        User user = new User(
                registerRequest.getEmail(),
                passwordEncoder.encode(registerRequest.getPassword()),
                Role.ROLE_DONOR,
                registerRequest.getFirstName(),
                registerRequest.getLastName(),
                registerRequest.getPhone()
        );
        user = userRepository.save(user);

        BloodGroup bg = null;
        if (registerRequest.getBloodGroup() != null && !registerRequest.getBloodGroup().isBlank()) {
            bg = BloodGroup.fromLabel(registerRequest.getBloodGroup());
        }

        DonorProfile profile = new DonorProfile(
                user,
                bg,
                registerRequest.getDateOfBirth(),
                registerRequest.getGender(),
                registerRequest.getEmergencyContact()
        );
        profile = donorProfileRepository.save(profile);

        String jwt = jwtUtils.generateTokenFromUsername(user.getEmail());

        return new AuthResponse(jwt, user.getId(), user.getEmail(), user.getRole().name(),
                user.getFirstName(), user.getLastName(), profile.getId(),
                profile.getBloodGroup() != null ? profile.getBloodGroup().getLabel() : null,
                profile.getDonorCardNumber());
    }
}
