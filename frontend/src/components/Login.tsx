import React, { useState } from "react";

interface LoginProps {
  startChat: (userName: string) => void;
}

const Login: React.FC<LoginProps> = ({ startChat }) => {
  const [userName, setUserName] = useState("");

  const handleStart = () => {
    if (userName.trim()) {
      startChat(userName);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h1>💬 ChatHub</h1>
        <p>Welcome to our chat application</p>
        <input
          type="text"
          placeholder="📝 Enter Your Name"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleStart()}
          autoFocus
        />
        <button onClick={handleStart} disabled={!userName.trim()}>
          Start Chatting
        </button>
      </div>
    </div>
  );
};

export default Login;
