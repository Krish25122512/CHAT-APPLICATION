import React from "react";
import type { Message } from "../types/Message";

interface Props {
  message: Message;
  currentUser: string;
}

const MessageBubble: React.FC<Props> = ({ message, currentUser }) => {
  const isMe = message.sender === currentUser;
  const isSystem = message.sender === "system";

  if (isSystem) {
    return <div className="system-msg">{message.text}</div>;
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`msg-row ${isMe ? "right" : "left"}`}>
      <div className={`msg-bubble ${isMe ? "me" : "other"}`}>
        {message.text && <div>{message.text}</div>}
        {message.file && (
          <div className="file-attachment">
            <div className="file-info">
              <span className="file-name">{message.file.name}</span>
              <span className="file-size">({formatFileSize(message.file.size)})</span>
            </div>
            <a
              href={`http://localhost:3001/uploads/${message.file.fileId}`}
              download={message.file.name}
              className="download-link"
            >
              Download
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;