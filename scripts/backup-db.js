// scripts/backup-db.js - Database Backup Script
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const backupDatabase = () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(__dirname, '..', 'backups');
  const backupFile = path.join(backupDir, offerspy-backup-${timestamp});

  // Create backups directory if it doesn't exist
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/offerspy';
  
  const command = mongodump --uri="${mongoUri} --out="${backupFile}`;
  
  console.log('Starting database backup...');
  
  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.error(❌ Backup failed: ${error});
      return;
    }
    
    if (stderr) {
      console.log(Backup warnings: ${stderr});
    }
    
    console.log(✅ Database backup completed: ${backupFile});
    console.log(stdout);
  });
};

// Run backup if called directly
if (require.main === module) {
  require('dotenv').config();
  backupDatabase();
}

module.exports = { backupDatabase };
