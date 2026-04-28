# ============================================
# Rosario Interactivo — Multi-stage Dockerfile
# ============================================

# --- Etapa 1: Build con Maven ---
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# Copiar el pom.xml primero (cache de dependencias)
COPY pom.xml .

# Descargar dependencias
RUN mvn dependency:go-offline -B || true

# Copiar código fuente y compilar
COPY src ./src
RUN mvn clean package -DskipTests -B

# --- Etapa 2: Runtime ligero ---
FROM eclipse-temurin:21-jre
WORKDIR /app

# Copiar el JAR compilado desde la etapa de build
COPY --from=build /app/target/*.jar app.jar

# Puerto que usa Spring Boot
EXPOSE 8080

# Variable de entorno para Render
ENV PORT=8080
ENV JAVA_OPTS="-Xmx256m -Xms128m"

# Ejecutar
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -Dserver.port=$PORT -jar app.jar"]
