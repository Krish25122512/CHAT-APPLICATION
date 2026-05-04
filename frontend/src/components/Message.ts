export interface Message {
  text?: string;
  sender: string;
  file?: {
    name: string;
    size: number;
    type: string;
    fileId?: string;
  };
  type?: "message" | "join";
}