package com.rosario.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PasoRosario {
    private String titulo;
    private String texto;
    private String tipoCuenta; // ej. "avemaria", "padrenuestro", "gloria", "inicio"
}
