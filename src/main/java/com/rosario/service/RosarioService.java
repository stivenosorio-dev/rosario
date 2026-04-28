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
            new PasoRosario("Señal de la Cruz y Credo", "Por la señal de la Santa Cruz, de nuestros enemigos, líbranos Señor Dios nuestro.\n\nCreo en Dios, Padre todopoderoso, Creador del cielo y de la tierra, creo en Jesucristo, su único Hijo nuestro Señor...", "cross"),
            new PasoRosario("Padrenuestro", "Por las intenciones del Santo Padre.\n\nPadre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.", "padrenuestro"),
            new PasoRosario("Avemaría (Fe)", "Para que aumente en nosotros la fe.\n\nDios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús.\n\nSanta María, Madre de Dios, ruega por nosotros pecadores, ahora y en la hora de nuestra muerte. Amén.", "avemaria"),
            new PasoRosario("Avemaría (Esperanza)", "Para que aumente en nosotros la esperanza.\n\nDios te salve, María, llena eres de gracia...", "avemaria"),
            new PasoRosario("Avemaría (Caridad)", "Para que aumente en nosotros la caridad.\n\nDios te salve, María, llena eres de gracia...", "avemaria"),
            new PasoRosario("Gloria", "Gloria al Padre, al Hijo y al Espíritu Santo. Como era en un principio, ahora y siempre, por los siglos de los siglos. Amén.", "gloria")
        );
    }

    private List<Misterio> obtenerMisteriosPorTipo(String tipo) {
        List<Misterio> misterios = new ArrayList<>();

        // Nombres de los misterios y sus imágenes locales
        // Convención: /img/misterios/{tipo}_{numero}.jpg
        // Ejemplo:    /img/misterios/gozoso_1.jpg ... gozoso_5.jpg
        List<String> nombres;
        String prefijo;

        if (tipo.equals("Gozosos")) {
            prefijo = "gozoso";
            nombres = List.of(
                "La Encarnación del Hijo de Dios",
                "La Visitación de Nuestra Señora a Santa Isabel",
                "El Nacimiento del Hijo de Dios",
                "La Presentación del Señor Jesús en el Templo",
                "La Pérdida del Niño Jesús y su hallazgo en el templo"
            );
        } else if (tipo.equals("Dolorosos")) {
            prefijo = "doloroso";
            nombres = List.of(
                "La Oración de Nuestro Señor en el Huerto",
                "La Flagelación del Señor",
                "La Coronación de Espinas",
                "El Camino del Monte Calvario",
                "La Crucifixión y Muerte de Nuestro Señor"
            );
        } else if (tipo.equals("Gloriosos")) {
            prefijo = "glorioso";
            nombres = List.of(
                "La Resurrección del Señor",
                "La Ascensión del Señor",
                "La Venida del Espíritu Santo",
                "La Asunción de Nuestra Señora a los Cielos",
                "La Coronación de la Santísima Virgen"
            );
        } else { // Luminosos
            prefijo = "luminoso";
            nombres = List.of(
                "El Bautismo en el Jordán",
                "La Autorrevelación en las bodas de Caná",
                "El Anuncio del Reino de Dios y a la conversión",
                "La Transfiguración",
                "La Institución de la Eucaristía"
            );
        }

        for (int m = 0; m < nombres.size(); m++) {
            String imagenUrl = "/img/misterios/" + prefijo + "_" + (m + 1) + ".jpg";
            
            List<PasoRosario> pasos = new ArrayList<>();
            pasos.add(new PasoRosario("Padrenuestro", "Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.", "padrenuestro"));
            for (int i = 1; i <= 10; i++) {
                pasos.add(new PasoRosario("Avemaría " + i + "/10", "Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús.\n\nSanta María, Madre de Dios, ruega por nosotros pecadores, ahora y en la hora de nuestra muerte. Amén.", "avemaria"));
            }
            pasos.add(new PasoRosario("Gloria", "Gloria al Padre, al Hijo y al Espíritu Santo. Como era en un principio, ahora y siempre, por los siglos de los siglos. Amén.", "gloria"));
            pasos.add(new PasoRosario("Jaculatoria de Fátima", "Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, y socorre especialmente a las más necesitadas de tu divina misericordia. Amén.", "gloria"));

            misterios.add(new Misterio((m + 1) + "º Misterio: " + nombres.get(m), imagenUrl, pasos));
        }

        return misterios;
    }
}
