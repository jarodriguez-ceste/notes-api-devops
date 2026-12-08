# Guía de trabajo (CESA7000) — no forma parte de la entrega

## 0. Antes de empezar: cambia estos valores
- `Jenkinsfile` → `IMAGE_NAME` (tu usuario de DockerHub)
- `.github/workflows/ci.yml` → `IMAGE_NAME`
- En GitHub (Settings > Secrets and variables > Actions): secretos `DOCKERHUB_USERNAME` y `DOCKERHUB_TOKEN`
- Opcional (SonarCloud): secreto `SONAR_TOKEN`, variable `ENABLE_SONAR=true` y `sonar.organization` en `sonar-project.properties`

## 1. Flujo de Git (evidencia ágil)
Haz cada bloque en su propia rama, con commits pequeños y un pull request que revises tú mismo (o un compañero) con comentarios reales.

| Rama | Contenido |
|---|---|
| `main` | Proyecto base + `.gitignore` (commit inicial) |
| `feature/jest-tests` | `package.json`, `package-lock.json`, `tests/` |
| `feature/dockerfile` | `Dockerfile`, `.dockerignore` |
| `feature/jenkins-pipeline` | `Jenkinsfile`, `sonar-project.properties` |
| `feature/github-actions` | `.github/workflows/ci.yml` |
| `feature/iac-compose` | `docker-compose.yml`, `infra/` |

Commits con formato claro, por ejemplo: `test: añade tests de rutas con supertest`, `ci: añade etapa Trivy antes del push`.
Un PR por rama, con descripción y al menos un comentario de revisión antes de hacer merge. Haz capturas de los PR.

## 2. Levantar Jenkins y SonarQube
```
docker compose up -d --build
```
- Jenkins: http://localhost:8080 (clave inicial: `docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword`)
- SonarQube: http://localhost:9000 (usuario/clave iniciales `admin`/`admin`, te pedirá cambiarla)

### Configuración en Jenkins
1. Plugins: NodeJS, SonarQube Scanner, Pipeline, Docker Pipeline (si no vienen).
2. Manage Jenkins > Tools: añade un NodeJS llamado **`node24`** (versión 24) y un SonarQube Scanner llamado **`sonar-scanner`**.
3. Manage Jenkins > System: añade un servidor SonarQube llamado **`sonarqube`** (URL `http://sonarqube:9000`) con un token generado en SonarQube (My Account > Security).
4. Credentials: crea `dockerhub-credentials` (usuario + token de DockerHub).
5. En SonarQube: Administration > Configuration > Webhooks → `http://jenkins:8080/sonarqube-webhook/` (necesario para el Quality Gate).
6. Crea un job "Pipeline from SCM" apuntando a tu repositorio de GitHub.

## 3. Comprobaciones locales rápidas
```
npm ci && npm test
docker build -t api-notas .
docker run --rm -p 3000:3000 api-notas      # http://localhost:3000/media?notas=5,7,9
```

## 4. Capturas obligatorias
- Jenkins: vista de etapas en verde, logs de test, SonarQube, Trivy y push
- GitHub Actions: ejecución en verde con los 3 jobs
- DockerHub: repositorio público con la imagen y sus tags
- SonarQube: dashboard del proyecto (y Quality Gate)
- Trivy: salida del escaneo
- Pull requests con revisión

## 5. Decisiones que puedes justificar en el informe
- `npm ci` en lugar de `npm install` (builds reproducibles)
- Imagen `node:24-alpine` (más pequeña, menos superficie de ataque) y usuario no root
- Trivy **antes** del push (no se publica una imagen vulnerable) y `--ignore-unfixed` (solo falla por lo que se puede arreglar)
- Quality Gate que bloquea el pipeline
- En GitHub Actions solo se publica desde `main`, no desde PRs
- SonarQube local no es accesible desde GitHub Actions → SonarCloud o dejarlo solo en Jenkins (explica qué elegiste y por qué)
- Montar el socket de Docker en Jenkins es cómodo pero un riesgo de seguridad
- Comparación: Jenkins (control total, plugins, mantenimiento propio) vs GitHub Actions (sin servidor, integrado con el repo, marketplace, menos control)
