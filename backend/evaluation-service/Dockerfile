FROM eclipse-temurin:21-jdk-alpine
RUN apk add --no-cache python3 nodejs g++
WORKDIR /app
COPY target/evaluation-service-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8084
ENTRYPOINT ["java", "-jar", "app.jar"]
