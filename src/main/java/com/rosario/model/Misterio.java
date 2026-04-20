package com.rosario.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Misterio {
    private String nombre; // ej. "La Encarnación del Hijo de Dios"
    private List<PasoRosario> pasos;
}
