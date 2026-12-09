pipeline {
    agent any

    environment {
        IMAGE_NAME  = 'jarodriguezceste/api-notas'
        IMAGE_TAG   = "${env.BUILD_NUMBER}"
        DOCKER_CRED = 'dockerhub-credentials'   // Usuario + token de DockerHub
    }

    options {
        timestamps()
        timeout(time: 20, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Checkout') {
            steps {
                // Clonado del repositorio configurado en el job
                checkout scm
            }
        }

        stage('Install') {
            steps {
                nodejs(nodeJSInstallationName: 'node24') {
                    sh 'node --version'
                    sh 'npm --version'
                    sh 'npm ci'
                }
            }
        }

        stage('Test') {
            steps {
                nodejs(nodeJSInstallationName: 'node24') {
                    sh 'npm test'
                }
            }
            post {
                always {
                    junit 'reports/junit.xml'
                    archiveArtifacts artifacts: 'coverage/lcov.info', allowEmptyArchive: true
                }
            }
        }

        stage('SonarQube') {
            steps {
                script {
                    // Configurar 'sonar-scanner' en Manage Jenkins > Tools
                    // y el servidor 'sonarqube' en Manage Jenkins > System
                    def scannerHome = tool 'sonar-scanner'
                    withSonarQubeEnv('sonarqube') {
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                // Requiere el webhook de SonarQube hacia Jenkins (ver GUIA.md)
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Build image') {
            steps {
                sh 'docker build -t ${IMAGE_NAME}:${IMAGE_TAG} -t ${IMAGE_NAME}:latest .'
            }
        }

        stage('Trivy scan') {
            steps {
                // Se escanea ANTES de publicar: si hay vulnerabilidades HIGH/CRITICAL
                // con parche disponible, el pipeline falla y la imagen no se sube.
                sh '''
                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      -v trivy-cache:/root/.cache/ \
                      aquasec/trivy:latest image \
                      --severity HIGH,CRITICAL \
                      --ignore-unfixed \
                      --exit-code 1 \
                      ${IMAGE_NAME}:${IMAGE_TAG}
                '''
            }
        }

        stage('Push to DockerHub') {
            steps {
                withCredentials([usernamePassword(credentialsId: env.DOCKER_CRED,
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_TOKEN')]) {
                    sh '''
                        echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin
                        docker push ${IMAGE_NAME}:${IMAGE_TAG}
                        docker push ${IMAGE_NAME}:latest
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker logout || true'
        }
        success {
            echo "Imagen publicada: ${IMAGE_NAME}:${IMAGE_TAG}"
        }
        failure {
            echo 'El pipeline ha fallado: revisa la etapa marcada en rojo.'
        }
    }
}
