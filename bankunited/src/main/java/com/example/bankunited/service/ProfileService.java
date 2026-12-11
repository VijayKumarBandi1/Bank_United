package com.example.bankunited.service;

import com.example.bankunited.dto.ProfileResponse;
import com.example.bankunited.dto.UpdateProfileRequest;

public interface ProfileService {
    ProfileResponse getProfile();

    ProfileResponse updateProfile(UpdateProfileRequest request);
}
