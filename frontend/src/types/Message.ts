export interface Message {
  id?: string;
  text: string;
  sender: string;
  type?: "message" | "join" | "system";
  file?: {
    name: string;
    size: number;
    type: string;
    fileId?: string; // Backend file ID for download
  };
  timestamp?: string | Date;
}
