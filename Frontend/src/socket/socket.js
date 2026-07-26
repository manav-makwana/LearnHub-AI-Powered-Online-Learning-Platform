import { io } from "socket.io-client";

// export socket
export default function connetWs() {
  return io("http://localhost:8080");
}
