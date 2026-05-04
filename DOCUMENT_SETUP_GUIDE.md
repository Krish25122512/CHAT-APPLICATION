# Document Sharing Feature Setup Guide

This guide will help you set up and run the document sharing feature for your chat application.

## Features Implemented

✅ **Document Upload**: Select and send documents with your chat messages
✅ **Backend File Storage**: Server stores uploaded files with unique IDs
✅ **Download on Click**: Click any document message to download the file
✅ **File Display**: Shows file name, size, type, and download indicator
✅ **Upload Status**: Visual feedback during file upload (hourglass icon)

## Installation & Setup

### Step 1: Install Backend Dependencies

Navigate to the backend folder and install required packages:

```bash
cd backend
npm install
```

This will install:
- **express**: Web framework for the server
- **multer**: Middleware for handling file uploads
- **cors**: Cross-Origin Resource Sharing support

### Step 2: Run the Backend Server

Start the backend server:

```bash
npm start
```

or for development with auto-reload:

```bash
npm run dev
```

You should see:
```
Server running on port 3001
```

### Step 3: Run the Frontend

In a new terminal, navigate to the frontend folder:

```bash
cd frontend
npm run dev
```

The application will be available at the URL shown in the terminal (usually `http://localhost:5173`).

## How to Use

### Sending Documents

1. **Select a Document**: Click the 📎 button in the chat footer
2. **Choose a File**: Select any file (PDF, Word, Excel, Images, etc.)
3. **Preview**: The selected file will appear in the message preview
4. **Send**: Click the ➤ button to send the file
5. **Upload Status**: The button changes to ⏳ during upload

### Downloading Documents

1. **Hover Over Document**: Messages with files show a 📄 icon
2. **Click to Download**: Click the file message to download it
3. **Download Indicator**: A ⬇️ icon appears on hover to indicate it's clickable

## File Structure

```
backend/
├── server.js                 # Main backend server with routes
├── package.json             # Dependencies
└── uploads/                 # Storage directory for uploaded files

frontend/
├── src/
│   ├── components/
│   │   ├── ChatWindow.tsx   # Enhanced with file upload logic
│   │   └── MessageBubble.tsx # Enhanced with download functionality
│   ├── types/
│   │   └── Message.ts       # Updated Message interface
│   └── App.tsx              # Async sendMessage support
└── app.css                  # Enhanced with document styles
```

## API Endpoints

### Upload Document
```bash
POST /api/documents/upload
Content-Type: multipart/form-data

Form Data:
- document: <File>

Response:
{
  "success": true,
  "fileId": "unique-file-id.pdf",
  "fileName": "document.pdf",
  "size": 1024000,
  "type": "application/pdf"
}
```

### Download Document
```bash
GET /api/documents/download/{fileId}

Response: Binary file download
```

### Get Document Info
```bash
GET /api/documents/{fileId}/info

Response:
{
  "fileId": "unique-file-id.pdf",
  "size": 1024000,
  "exists": true
}
```

## Troubleshooting

### Backend won't start
- Make sure port 3001 is available
- Check that all dependencies are installed: `npm install`
- Verify Node.js version is 16 or higher

### Files not uploading
- Check that the `uploads/` directory exists and is writable
- Verify CORS is enabled in both frontend and backend
- Check browser console for error messages

### Can't download files
- Ensure the backend is running on port 3001
- Check that the file exists in the `backend/uploads/` directory
- Verify the fileId matches the uploaded file

### File types not supported
- Supported formats: PDF, DOC, DOCX, TXT, XLS, XLSX, PPT, PPTX, JPG, JPEG, PNG, GIF, ZIP
- Modify the `accept` attribute in ChatWindow.tsx to add more types
- Backend accepts any file type by default

## Production Considerations

For production deployment:

1. **File Storage**: Consider using cloud storage (AWS S3, Google Cloud Storage)
2. **File Size Limits**: Currently accepts files up to multer's default (50MB)
3. **Security**: Add authentication before handling file uploads
4. **Virus Scanning**: Implement file scanning for security
5. **Cleanup**: Implement automatic cleanup of old uploaded files
6. **Database**: Store file metadata in a proper database instead of in memory

## Next Steps

- Add user authentication
- Implement file deletion/management
- Add file sharing between users
- Store files in cloud storage
- Add progress bar for file uploads
- Implement file previews before download
