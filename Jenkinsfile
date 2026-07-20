pipeline {
    agent any

    environment {
        DOCKER_COMPOSE_FILE = 'docker-compose.yml'
        FRONTEND_IMAGE      = 'cloudmetrics-hub/frontend'
        BACKEND_IMAGE       = 'cloudmetrics-hub/backend'
        IMAGE_TAG           = "${env.BUILD_NUMBER}"
        REMOTE_HOST         = "${params.DEPLOY_HOST ?: ''}"
        REMOTE_USER         = "${params.DEPLOY_USER ?: 'ubuntu'}"
    }

    parameters {
        string(name: 'DEPLOY_HOST', defaultValue: '', description: 'IP pública del servidor EC2 (vacío = solo build)')
        string(name: 'DEPLOY_USER', defaultValue: 'ubuntu', description: 'Usuario SSH del servidor')
        choice(name: 'DOCKER_REGISTRY', choices: ['local', 'dockerhub'], description: 'Registry para las imágenes')
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'echo "Branch: ${GIT_BRANCH} | Commit: ${GIT_COMMIT}"'
            }
        }

        stage('Lint & Test - Frontend') {
            steps {
                dir('frontend') {
                    sh '''
                        npm ci --legacy-peer-deps
                        npm run lint || true
                        npm run build
                    '''
                }
            }
        }

        stage('Lint & Test - Backend') {
            steps {
                dir('backend') {
                    sh '''
                        python -m venv venv
                        . venv/bin/activate
                        pip install -r requirements.txt
                        pip install flake8
                        flake8 src/ --max-line-length=120 --ignore=E501 || true
                    '''
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                sh """
                    docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} ./frontend
                    docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} ./backend
                """
            }
        }

        stage('Tag & Push to Registry') {
            when {
                expression { params.DOCKER_REGISTRY == 'dockerhub' }
            }
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh """
                        echo "\${DOCKER_PASS}" | docker login -u "\${DOCKER_USER}" --password-stdin
                        docker tag ${FRONTEND_IMAGE}:${IMAGE_TAG} \${DOCKER_USER}/${FRONTEND_IMAGE}:${IMAGE_TAG}
                        docker tag ${FRONTEND_IMAGE}:${IMAGE_TAG} \${DOCKER_USER}/${FRONTEND_IMAGE}:latest
                        docker tag ${BACKEND_IMAGE}:${IMAGE_TAG} \${DOCKER_USER}/${BACKEND_IMAGE}:${IMAGE_TAG}
                        docker tag ${BACKEND_IMAGE}:${IMAGE_TAG} \${DOCKER_USER}/${BACKEND_IMAGE}:latest
                        docker push \${DOCKER_USER}/${FRONTEND_IMAGE}:${IMAGE_TAG}
                        docker push \${DOCKER_USER}/${FRONTEND_IMAGE}:latest
                        docker push \${DOCKER_USER}/${BACKEND_IMAGE}:${IMAGE_TAG}
                        docker push \${DOCKER_USER}/${BACKEND_IMAGE}:latest
                    """
                }
            }
        }

        stage('Deploy to EC2') {
            when {
                expression { params.DEPLOY_HOST?.trim() }
            }
            steps {
                sshagent(["ec2-ssh-key"]) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${REMOTE_USER}@${REMOTE_HOST} '
                            cd /home/${REMOTE_USER}/cloudmetrics-hub &&
                            git pull origin ${GIT_BRANCH} &&
                            export USE_DYNAMODB=true &&
                            docker-compose down &&
                            docker-compose up -d --build
                        '
                    """
                }
            }
        }

        stage('Health Check') {
            when {
                expression { params.DEPLOY_HOST?.trim() }
            }
            steps {
                sh """
                    sleep 15
                    curl -sf http://${params.DEPLOY_HOST}:8000/api/v1/health || \
                    (echo "Health check failed!" && exit 1)
                """
            }
        }
    }

    post {
        success {
            echo 'Pipeline ejecutado exitosamente.'
        }
        failure {
            echo 'Pipeline falló. Revisar logs.'
        }
        cleanup {
            sh '''
                docker rmi ${FRONTEND_IMAGE}:${IMAGE_TAG} ${BACKEND_IMAGE}:${IMAGE_TAG} 2>/dev/null || true
            '''
        }
    }
}
