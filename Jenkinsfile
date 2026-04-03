pipeline {
  agent any

  environment {
    REMOTE_USER = 'deployer'
    REMOTE_HOST = '192.168.1.121'
    REMOTE_DIR  = '/home/deployer/projects/frontend/phf-ui-web'
  }

  stages {
    stage('Clone repo') {
      steps {
        git branch: 'main', url: 'https://github.com/hiai-phuhoafood/phf-ui-web.git'
      }
    }

    stage('Build') {
      steps {
        sh 'npm install'
        sh 'npm run build'
      }
    }

    stage('Deploy to FE VM') {
      steps {
        sh """
          scp -r ./dist/* $REMOTE_USER@$REMOTE_HOST:$REMOTE_DIR
        """
      }
    }

    stage('Restart app on FE') {
      steps {
        sh """
          ssh $REMOTE_USER@$REMOTE_HOST 'pm2 restart phu-hoa-food-dev || pm2 start npm --name "phu-hoa-food-dev" -- run dev'
        """
      }
    }
  }
}
