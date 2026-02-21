export interface KeybaseMessage {
  id: number;
  channel: KeybaseChannel;
  sender: string;
  content: string;
  timestamp: number;
}

export interface KeybaseChannel {
  name: string;
  members_type?: string;
  topic_name?: string;
}
