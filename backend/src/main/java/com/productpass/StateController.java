package com.productpass;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/state")
public class StateController {
    private final JdbcTemplate jdbc;
    private final ObjectMapper mapper;

    public StateController(JdbcTemplate jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Map<String, Object> load() {
        long version = jdbc.queryForObject("SELECT version FROM state_version WHERE id=1", Long.class);
        ObjectNode state = mapper.createObjectNode();
        // version 0 means nothing has been saved yet
        if (version > 0) {
            for (String name : new String[] {"users", "products", "serviceRecords", "transfers",
                    "notifications", "categories", "verificationLogs"}) {
                state.putArray(name);
            }
            jdbc.query("SELECT collection, data FROM records ORDER BY collection, position", rs -> {
                try {
                    state.withArray("/" + rs.getString(1)).add(mapper.readTree(rs.getString(2)));
                } catch (JsonProcessingException e) {
                    throw new IllegalStateException(e);
                }
            });
        }
        return Map.of("version", version, "state", state);
    }

    @PutMapping
    @Transactional
    public ResponseEntity<?> save(@RequestParam long version, @RequestBody ObjectNode state) {
        // reject a save made from an out-of-date copy
        int updated = jdbc.update("UPDATE state_version SET version=version+1 WHERE id=1 AND version=?", version);
        if (updated == 0) return ResponseEntity.status(409).body(Map.of("error", "Data changed. Reload."));
        jdbc.update("DELETE FROM records");
        state.fields().forEachRemaining(entry -> {
            if (!(entry.getValue() instanceof ArrayNode rows)) return;
            int position = 0;
            for (JsonNode row : rows) {
                jdbc.update("INSERT INTO records (collection, id, position, data) VALUES (?,?,?,?)",
                        entry.getKey(), row.path("id").asText(), position++, row.toString());
            }
        });
        return ResponseEntity.ok(Map.of("version", version + 1));
    }
}
