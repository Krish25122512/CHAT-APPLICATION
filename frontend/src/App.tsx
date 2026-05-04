import { useState } from "react";
import "./App.css";
import Login from "./components/Login.tsx";
import ChatWindow from "./components/ChatWindow.tsx";

function App() {
  const [userName, setUserName] = useState("");
  const [isStarted, setIsStarted] = useState(false);

  const startChat = (name: string) => {
    setUserName(name);
    setIsStarted(true);
  };

  if (!isStarted) {
    return <Login startChat={startChat} />;
  }

  return (
    <div className="app-single">
      <ChatWindow name={userName} />
    </div>
  );
}

export default App;
