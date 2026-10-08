const fs = require('fs');
const path = require('path');

const structure = {
  "server": {
    "config": {
      "firebase.js": "",
      "constants.js": ""
    },
    "middleware": {
      "auth.js": "",
      "roleCheck.js": "",
      "validation.js": ""
    },
    "routes": {
      "users.js": "",
      "facilities.js": "",
      "bookings.js": "",
      "events.js": "",
      "maintenance.js": "",
      "notifications.js": "",
      "staff.js": "",
      "analytics.js": ""
    },
    "controllers": {
      "userController.js": "",
      "bookingController.js": ""
    },
    "utils": {
      "helpers.js": "",
      "emailService.js": ""
    }
  }
};

// Recursive function to create folders and files
function createStructure(basePath, obj) {
  for (const name in obj) {
    const fullPath = path.join(basePath, name);
    if (typeof obj[name] === 'string') {
      if (!fs.existsSync(fullPath)) {  // <- don't overwrite
        fs.writeFileSync(fullPath, obj[name]);
        console.log(`Created file: ${fullPath}`);
      } else {
        console.log(`Skipped existing file: ${fullPath}`);
      }
    } else {
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath);
        console.log(`Created folder: ${fullPath}`);
      } else {
        console.log(`Skipped existing folder: ${fullPath}`);
      }
      createStructure(fullPath, obj[name]);
    }
  }
}

// Run the script
createStructure(__dirname, structure);
