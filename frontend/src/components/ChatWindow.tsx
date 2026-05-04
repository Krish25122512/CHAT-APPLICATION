import React, { useState, useEffect, useRef } from "react";
import type { Message } from "../types/Message";
import MessageBubble from "./MessageBubble";
import EmojiPicker from "./EmojiPicker";
import { socket } from "../socket";
import "./ChatWindow.css";

interface Props {
  name: string;
}

const ChatWindow: React.FC<Props> = ({ name }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [incomingCall, setIncomingCall] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [callerName, setCallerName] = useState("");
  const [callOffer, setCallOffer] = useState<RTCSessionDescriptionInit | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const chatBodyRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    socket.emit("join_chat", name);

    const handleReceive = (data: Message) => {
      setMessages((prev) => [
        ...prev,
        {
          ...data,
          id: data.id ?? `${Date.now()}-${prev.length}`,
        },
      ]);
    };

    const handleIncomingCall = (payload: { caller: string; offer: RTCSessionDescriptionInit }) => {
      setCallerName(payload.caller);
      setCallOffer(payload.offer);
      setIncomingCall(true);
    };

    const handleCallAnswered = async (payload: { answer: RTCSessionDescriptionInit }) => {
      if (peerRef.current) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(payload.answer));
      }
    };

    const handleIce = async (payload: { candidate: RTCIceCandidateInit }) => {
      if (peerRef.current && payload.candidate) {
        await peerRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
      }
    };

    const handleCallEnded = () => {
      closeCall();
    };

    socket.on("receive_message", handleReceive);
    socket.on("incoming_call", handleIncomingCall);
    socket.on("call_answered", handleCallAnswered);
    socket.on("ice_candidate", handleIce);
    socket.on("end_call", handleCallEnded);

    return () => {
      socket.off("receive_message", handleReceive);
      socket.off("incoming_call", handleIncomingCall);
      socket.off("call_answered", handleCallAnswered);
      socket.off("ice_candidate", handleIce);
      socket.off("end_call", handleCallEnded);
    };
  }, [name]);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (inCall && localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
      localVideoRef.current.play().catch((err) => console.log("Local video play error:", err));
    }
  }, [inCall, localStream]);

  useEffect(() => {
    if (inCall && remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
      remoteVideoRef.current.play().catch((err) => console.log("Remote video play error:", err));
    }
  }, [inCall, remoteStream]);

  const createPeerConnection = () => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice_candidate", { candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      } else if (event.track) {
        const stream = new MediaStream();
        stream.addTrack(event.track);
        setRemoteStream(stream);
      }
    };

    return pc;
  };

  const openMedia = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setLocalStream(stream);
    return stream;
  };

  const startCall = async () => {
    const stream = await openMedia();
    const pc = createPeerConnection();
    peerRef.current = pc;

    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit("start_call", { caller: name, offer });
    setInCall(true);
  };

  const answerCall = async () => {
    if (!callOffer) return;
    const stream = await openMedia();
    const pc = createPeerConnection();
    peerRef.current = pc;

    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    await pc.setRemoteDescription(new RTCSessionDescription(callOffer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("answer_call", { answer });
    setIncomingCall(false);
    setInCall(true);
  };

  const closeCall = () => {
    peerRef.current?.close();
    peerRef.current = null;
    localStream?.getTracks().forEach((track) => track.stop());
    remoteStream?.getTracks().forEach((track) => track.stop());
    setLocalStream(null);
    setRemoteStream(null);
    setInCall(false);
    setIncomingCall(false);
    setCallerName("");
    setCallOffer(null);
  };

  const endCall = () => {
    socket.emit("end_call");
    closeCall();
  };

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('document', file);

    try {
      const response = await fetch('http://localhost:3001/api/documents/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Upload failed:', error);
      return null;
    }
  };

  const sendMessage = async () => {
    if (!input.trim() && !selectedFile) return;

    let fileData = undefined;
    if (selectedFile) {
      const uploadResult = await uploadFile(selectedFile);
      if (uploadResult) {
        fileData = {
          name: uploadResult.fileName,
          size: uploadResult.size,
          type: uploadResult.type,
          fileId: uploadResult.fileId,
        };
      }
    }

    const msg: Message = {
      text: input.trim(),
      sender: name,
      type: "message",
      timestamp: new Date().toISOString(),
      id: `${Date.now()}`,
      file: fileData,
    };

    socket.emit("send_message", msg);
    setInput("");
    setSelectedFile(null);
  };

  const handleEmoji = (emoji: string) => {
    setInput((prev) => prev + emoji);
    setShowEmoji(false);
  };

  const avatarLetter = name.trim()[0]?.toUpperCase() || "U";

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="header-content">
          <div className="header-user">
            <div className="user-avatar">{avatarLetter}</div>
            <div className="user-info">
              <h2>{name}</h2>
              <p>{inCall ? "In video call" : "Connected to chat"}</p>
            </div>
          </div>
          <div className="header-actions">
            <button className="action-btn" title="Start video call" onClick={startCall}>
              📹
            </button>
            <button className="action-btn" title="Toggle emoji picker" onClick={() => setShowEmoji((prev) => !prev)}>
              😊
            </button>
            <button className="action-btn" title="Reload chat" onClick={() => window.location.reload()}>
              ↻
            </button>
          </div>
        </div>
      </div>

      {incomingCall && !inCall && (
        <div className="call-banner">
          <span>{callerName} is calling...</span>
          <button className="call-button accept" onClick={answerCall}>
            Answer
          </button>
          <button className="call-button decline" onClick={closeCall}>
            Decline
          </button>
        </div>
      )}

      <div className="chat-body" ref={chatBodyRef}>
        {messages.length === 0 ? (
          <div className="empty-chat">
            <p>Open another tab to see the joined-chat notification here.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble key={msg.id ?? `${msg.text}-${Math.random()}`} message={msg} currentUser={name} />
          ))
        )}

        {inCall && (
          <div className="video-grid">
            <div className="video-card">
              <h3>You</h3>
              <video ref={localVideoRef} autoPlay muted playsInline className="video-box" />
            </div>
          </div>
        )}
      </div>

      <div className="chat-footer">
        <input
          className="chat-input"
          value={input}
          placeholder="Type your message..."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <input
          type="file"
          id="file-input"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
          accept=".pdf,.doc,.docx,.txt,.jpg,.png,.gif"
        />
        <label htmlFor="file-input" className="file-btn">📎</label>
        <button className="send-button" onClick={sendMessage}>
          Send
        </button>
        {inCall && (
          <button className="end-call-button" onClick={endCall}>
            End Call
          </button>
        )}
      </div>

      {showEmoji && <EmojiPicker onSelectEmoji={handleEmoji} />}
    </div>
  );
};

export default ChatWindow;
