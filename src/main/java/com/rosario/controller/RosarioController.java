package com.rosario.controller;

import com.rosario.service.RosarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.Map;

@Controller
public class RosarioController {

    @Autowired
    private RosarioService rosarioService;

    // Retorna la vista principal del frontend servida por Thymeleaf
    @GetMapping("/")
    public String index() {
        return "index";
    }

    // Endpoint REST para la lógica dinámica de la app web
    @GetMapping("/api/rosario/dia")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> getRosarioDia() {
        return ResponseEntity.ok(rosarioService.obtenerRosarioDelDia());
    }
}
