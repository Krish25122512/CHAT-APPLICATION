import React from "react";

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
}

const EMOJIS = [
  "😊", "😂", "❤️", "🥰", "😍", "😘", "😢", "😭",
  "😱", "😡", "😠", "😤", "😎", "🤔", "😴", "🤗",
  "👍", "👎", "🙌", "👏", "🙏", "💪", "🚀", "🎉",
  "🎊", "🎈", "🎁", "⭐", "🌟", "✨", "💯", "🔥",
  "👀", "🥳", "😇", "🤨", "😏", "😌", "😍", "🤩",
  "😳", "🥺", "😬", "🤐", "😑", "😒", "🙃", "😉",
];

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelectEmoji }) => {
  return (
    <div className="emoji-picker">
      <div className="emoji-grid">
        {EMOJIS.map((emoji, index) => (
          <button
            key={index}
            className="emoji-item"
            onClick={() => onSelectEmoji(emoji)}
            title={emoji}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmojiPicker;
