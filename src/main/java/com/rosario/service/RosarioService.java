package com.rosario.service;

import com.rosario.model.Misterio;
import com.rosario.model.PasoRosario;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class RosarioService {

    public Map<String, Object> obtenerRosarioDelDia() {
        DayOfWeek dia = LocalDate.now().getDayOfWeek();
        String tipoMisterio = determinarTipoMisterio(dia);
        
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("dia", dia.toString());
        respuesta.put("tipoMisterio", tipoMisterio);
        respuesta.put("pasosIniciales", obtenerPasosIniciales());
        respuesta.put("misterios", obtenerMisteriosPorTipo(tipoMisterio));
        
        return respuesta;
    }

    private String determinarTipoMisterio(DayOfWeek dia) {
        return switch (dia) {
            case MONDAY, SATURDAY -> "Gozosos";
            case TUESDAY, FRIDAY -> "Dolorosos";
            case WEDNESDAY, SUNDAY -> "Gloriosos";
            case THURSDAY -> "Luminosos";
        };
    }

    private List<PasoRosario> obtenerPasosIniciales() {
        return List.of(
            new PasoRosario("Señal de la Cruz", "Por la señal de la santa cruz, de nuestros enemigos, líbranos, Señor, Dios nuestro...", "inicio"),
            new PasoRosario("Acto de Contrición", "Señor mío Jesucristo, Dios y Hombre verdadero...", "inicio")
        );
    }

    private List<Misterio> obtenerMisteriosPorTipo(String tipo) {
        // Estructura de modelo basico. Después puede expandirse en una base de datos o properties.
        List<Misterio> misterios = new ArrayList<>();
        
        for (int m = 1; m <= 5; m++) {
            List<PasoRosario> pasos = new ArrayList<>();
            pasos.add(new PasoRosario("Padrenuestro", "Padre nuestro, que estás en el cielo, santificado sea tu Nombre...", "padrenuestro"));
            for (int i = 1; i <= 10; i++) {
                pasos.add(new PasoRosario("Avemaría " + i, "Dios te salve, María, llena eres de gracia...", "avemaria"));
            }
            pasos.add(new PasoRosario("Gloria", "Gloria al Padre, al Hijo y al Espíritu Santo. Como era en un principio...", "gloria"));
            
            misterios.add(new Misterio("Misterio " + m + " (" + tipo + ")", pasos));
        }

        return misterios;
    }
}
