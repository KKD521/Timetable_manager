package com.edusched.controller;

import com.edusched.dto.request.SectionRequest;
import com.edusched.dto.response.SectionResponse;
import com.edusched.service.SectionService;
import com.edusched.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/sections")
@RequiredArgsConstructor
@Tag(name = "Sections", description = "Section / Class management APIs")
@SecurityRequirement(name = "bearerAuth")
public class SectionController {

    private final SectionService sectionService;

    @GetMapping
    @Operation(summary = "Get all sections")
    public ResponseEntity<ApiResponse<List<SectionResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(sectionService.getAll()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get section by ID")
    public ResponseEntity<ApiResponse<SectionResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(sectionService.getById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new section")
    public ResponseEntity<ApiResponse<SectionResponse>> create(
            @Valid @RequestBody SectionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Section created", sectionService.create(request)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a section")
    public ResponseEntity<ApiResponse<SectionResponse>> update(
            @PathVariable Long id, @Valid @RequestBody SectionRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Section updated", sectionService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a section")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        sectionService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Section deleted", null));
    }
}
