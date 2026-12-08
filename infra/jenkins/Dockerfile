# Jenkins con el cliente de Docker instalado (para construir imágenes desde los jobs)
FROM jenkins/jenkins:lts-jdk21
USER root
RUN apt-get update && apt-get install -y --no-install-recommends docker.io \
    && rm -rf /var/lib/apt/lists/*
# Se mantiene root para poder usar el socket de Docker en un entorno de laboratorio.
# En producción habría que usar un agente aislado o Docker rootless (comentar en el informe).
