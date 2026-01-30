/*
  Google Apps Script code for Image Upload to Google Drive
  
  Instructions:
  1. Go to https://script.google.com/
  2. Create a new project.
  3. Paste this code into 'Code.gs'.
  4. Save the project.
  5. Click 'Deploy' -> 'New deployment'.
  6. Select type: 'Web app'.
  7. Description: 'SMM Upload'.
  8. Execute as: 'Me'.
  9. Who has access: 'Anyone' (Important for the app to access it without complex OAuth).
  10. Copy the 'Web App URL' and paste it into your application.
*/

const FOLDER_ID = '1lBo9406GdZpeMltrPFZfAlt5bH1isICI';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const fileName = data.filename;
    const base64Content = data.file.split(',')[1]; // Remove 'data:image/jpeg;base64,' prefix
    
    const folder = DriveApp.getFolderById(FOLDER_ID);
    const contentType = data.file.substring(5, data.file.indexOf(';'));
    
    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64Content), 
      contentType, 
      fileName
    );
    
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    const fileUrl = "https://lh3.googleusercontent.com/d/" + file.getId();
    
    return ContentService.createTextOutput(JSON.stringify({ 
      status: 'success', 
      url: fileUrl 
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ 
      status: 'error', 
      message: error.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle OPTIONS for CORS
function doOptions(e) {
  return ContentService.createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT);
}
