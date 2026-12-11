package com.example.bankunited;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class PortalApiIntegrationTest {
    @Autowired
    private WebApplicationContext applicationContext;

    @Autowired
    private FilterChainProxy securityFilterChain;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(applicationContext)
                .addFilters(securityFilterChain)
                .build();
    }

    @Test
    void authenticationProfileDashboardLogoutAndOpenApiFlow() throws Exception {
        mockMvc.perform(options("/api/v1/profile")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "PUT")
                        .header("Access-Control-Request-Headers", "authorization,content-type"))
                .andExpect(status().isOk())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers
                        .header().string("Access-Control-Allow-Origin", "http://localhost:3000"));

        mockMvc.perform(get("/api/v1/dashboard"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content("{\"username\":\"user1\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());

        String loginJson = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content("{\"username\":\"user1\",\"password\":\"test123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value("123"))
                .andReturn()
                .getResponse()
                .getContentAsString();
        String token = JsonPath.read(loginJson, "$.accessToken");

        mockMvc.perform(get("/api/v1/dashboard").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeName").value("John Smith"))
                .andExpect(jsonPath("$.totalTasks").value(12))
                .andExpect(jsonPath("$.pendingRequests").value(3))
                .andExpect(jsonPath("$.recentActivities.length()").value(5));
        mockMvc.perform(get("/api/v1/profile").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeId").value("EMP-1001"));
        mockMvc.perform(put("/api/v1/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"john.updated@bankunited.example\","
                                + "\"employeeName\":\"John A. Smith\","
                                + "\"phone\":\"+1 305-555-0142\","
                                + "\"department\":\"Commercial Banking\","
                                + "\"role\":\"Senior Analyst\","
                                + "\"manager\":\"Alex Johnson\","
                                + "\"officeLocation\":\"Miami Lakes HQ - Floor 5\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeName").value("John A. Smith"))
                .andExpect(jsonPath("$.employeeId").value("EMP-1001"))
                .andExpect(jsonPath("$.department").value("Commercial Banking"))
                .andExpect(jsonPath("$.role").value("Senior Analyst"))
                .andExpect(jsonPath("$.manager").value("Alex Johnson"))
                .andExpect(jsonPath("$.officeLocation").value("Miami Lakes HQ - Floor 5"));
        mockMvc.perform(post("/api/v1/auth/logout").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("success"));
        mockMvc.perform(get("/api/v1/profile").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());

        String openApi = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        assertEquals("3.0.1", JsonPath.read(openApi, "$.openapi"));
        assertNotNull(JsonPath.read(openApi, "$.paths['/api/v1/auth/login'].post"));
        assertNotNull(JsonPath.read(openApi, "$.paths['/api/v1/auth/sso-login'].post"));
        assertNotNull(JsonPath.read(openApi, "$.paths['/api/v1/auth/logout'].post"));
        assertNotNull(JsonPath.read(openApi, "$.paths['/api/v1/dashboard'].get"));
        assertNotNull(JsonPath.read(openApi, "$.paths['/api/v1/profile'].get"));
        assertNotNull(JsonPath.read(openApi, "$.paths['/api/v1/profile'].put"));
        var ssoResponse = mockMvc.perform(post("/api/v1/auth/sso-login"))
                .andReturn()
                .getResponse();
        assertEquals(200, ssoResponse.getStatus(), ssoResponse.getContentAsString());
        assertNotNull(JsonPath.read(ssoResponse.getContentAsString(), "$.accessToken"));
    }
}
