package com.travelsync.controller;

import com.travelsync.dto.checklist.ChecklistRequest;
import com.travelsync.dto.checklist.ChecklistResponse;
import com.travelsync.service.ChecklistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/checklist")
@RequiredArgsConstructor
public class ChecklistController {

    private final ChecklistService checklistService;

    // GET checklist items, optionally filtered by tripId (?tripId=1)
    @GetMapping
    public ResponseEntity<List<ChecklistResponse>> getChecklist(
            @RequestParam(required = false) Long tripId,
            Authentication auth) {
        return ResponseEntity.ok(checklistService.getChecklist(auth.getName(), tripId));
    }

    // POST create a new checklist item
    @PostMapping
    public ResponseEntity<ChecklistResponse> addChecklistItem(
            @RequestBody ChecklistRequest request,
            Authentication auth) {
        return ResponseEntity.ok(checklistService.addChecklistItem(auth.getName(), request));
    }

    // POST seed default packing template for a trip
    @PostMapping("/seed-defaults/{tripId}")
    public ResponseEntity<List<ChecklistResponse>> seedDefaults(
            @PathVariable Long tripId,
            Authentication auth) {
        return ResponseEntity.ok(checklistService.seedDefaultPackingList(tripId, auth.getName()));
    }

    // PUT update checklist item
    @PutMapping("/{id}")
    public ResponseEntity<ChecklistResponse> updateChecklistItem(
            @PathVariable Long id,
            @RequestBody ChecklistRequest request,
            Authentication auth) {
        return ResponseEntity.ok(checklistService.updateChecklistItem(id, request, auth.getName()));
    }

    // PATCH toggle completed state
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ChecklistResponse> toggleChecklistItem(
            @PathVariable Long id,
            Authentication auth) {
        return ResponseEntity.ok(checklistService.toggleChecklistItem(id, auth.getName()));
    }

    // PATCH reset checklist items progress
    @PatchMapping("/reset")
    public ResponseEntity<List<ChecklistResponse>> resetChecklist(
            @RequestParam(required = false) Long tripId,
            Authentication auth) {
        return ResponseEntity.ok(checklistService.resetChecklist(auth.getName(), tripId));
    }

    // DELETE an item
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChecklistItem(
            @PathVariable Long id,
            Authentication auth) {
        checklistService.deleteChecklistItem(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
