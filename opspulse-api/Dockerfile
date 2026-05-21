# Stage 1 (Builder)
FROM maven:3.9-eclipse-temurin-17 AS builder
WORKDIR /app

# Copy the root multi-module POM and the opspulse-api module
COPY pom.xml .
COPY opspulse-api/pom.xml opspulse-api/
COPY opspulse-api/src opspulse-api/src/

# Compile and run 'mvn clean package -DskipTests' on the backend source
RUN mvn -pl opspulse-api clean package -DskipTests

# Stage 2 (Runner)
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Create a non-root group and user ('appuser') for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

# Copy only the compiled target JAR file from the builder stage
COPY --from=builder /app/opspulse-api/target/*.jar app.jar

# Expose the Spring Boot port
EXPOSE 8080

# Configure the non-root execution entrypoint
ENTRYPOINT ["java", "-jar", "app.jar"]
