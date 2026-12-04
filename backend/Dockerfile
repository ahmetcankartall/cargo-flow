FROM eclipse-temurin:17-jdk-jammy AS build
WORKDIR /app

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

COPY src/ src/
RUN ./mvnw -B clean package -DskipTests

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

COPY --from=build /app/target/cargo-flow-backend-*.jar /app/app.jar

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "if [ -n \"$DATABASE_URL\" ] && [ -z \"$DB_URL\" ]; then case \"$DATABASE_URL\" in jdbc:*) DB_URL=\"$DATABASE_URL\" ;; postgresql://*|postgres://*) database_url=${DATABASE_URL#*://}; database_url=${database_url#*@}; DB_URL=\"jdbc:postgresql://$database_url\" ;; *) echo 'DATABASE_URL must be a PostgreSQL URL' >&2; exit 1 ;; esac; export DB_URL; fi; exec java -jar /app/app.jar"]
