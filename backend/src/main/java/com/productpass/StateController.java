package com.productpass;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/state")
public class StateController {
    private static final List<String> COLLECTIONS = List.of(
            "users", "products", "serviceRecords", "transfers",
            "notifications", "categories", "verificationLogs");
    private static final Set<String> ALLOWED_COLLECTIONS = Set.copyOf(COLLECTIONS);

    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public StateController(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Map<String, Object> load() {
        Long queriedVersion = jdbc.queryForObject("SELECT version FROM state_version WHERE id=1", Long.class);
        long version = queriedVersion == null ? 0L : queriedVersion;
        ObjectNode state = mapper.createObjectNode();
        // version 0 means nothing has been saved yet
        if (version > 0) {
            for (String name : COLLECTIONS) {
                state.putArray(name);
            }
            jdbc.query("SELECT collection, data FROM records ORDER BY collection, position", rs -> {
                String collection = rs.getString(1);
                if (!ALLOWED_COLLECTIONS.contains(collection)) {
                    return;
                }
                try {
                    state.withArray("/" + collection).add(mapper.readTree(rs.getString(2)));
                } catch (JsonProcessingException e) {
                    throw new IllegalStateException("Invalid JSON stored for collection: " + collection, e);
                }
            });
        }
        return Map.of("version", version, "state", state);
    }

    @PutMapping
    @Transactional
    public ResponseEntity<?> save(@RequestParam long version, @RequestBody ObjectNode state) {
        if (version < 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Version must be zero or greater."));
        }
        if (state == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "State payload is required."));
        }

        // Validate payload before modifying any rows
        var fields = state.fields();
        while (fields.hasNext()) {
            var entry = fields.next();
            String collection = entry.getKey();
            if (!ALLOWED_COLLECTIONS.contains(collection)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Unknown collection: " + collection));
            }
            if (!(entry.getValue() instanceof ArrayNode rows)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Collection must be an array: " + collection));
            }
            for (JsonNode row : rows) {
                String id = row.path("id").asText("").trim();
                if (id.isEmpty()) {
                    return ResponseEntity.badRequest().body(Map.of("error", "Every record must have a non-empty id in: " + collection));
                }
            }
        }

        // reject a save made from an out-of-date copy
        int updated = jdbc.update("UPDATE state_version SET version=version+1 WHERE id=1 AND version=?", version);
        if (updated == 0) {
            return ResponseEntity.status(409).body(Map.of("error", "Data changed. Reload."));
        }

        jdbc.update("DELETE FROM records");
        state.fields().forEachRemaining(entry -> {
            ArrayNode rows = (ArrayNode) entry.getValue();
            int position = 0;
            for (JsonNode row : rows) {
                jdbc.update("INSERT INTO records (collection, id, position, data) VALUES (?,?,?,?)",
                        entry.getKey(), row.path("id").asText().trim(), position++, row.toString());
            }
        });
        return ResponseEntity.ok(Map.of("version", version + 1));
    }
}
