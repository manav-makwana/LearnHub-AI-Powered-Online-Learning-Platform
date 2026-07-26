import Msg from "../Models/Msg.js";

export default function connectIo(io) {
  let onlineUsers = [];

  io.on("connection", (socket) => {
    console.log("user connected", socket.id);

    socket.on("joinroom", async (info) => {
      const roomId = info.id;
      socket.join(roomId);
      socket.roomId = roomId;
      socket.userName = info.userName;
      const oldMsg = await Msg.find({ roomId: roomId });

      if (oldMsg) {
        io.to(socket.roomId).emit("oldMsg", oldMsg);
      }
    });

    socket.on("online", (userName) => {
      socket.userName = userName;
      if (!onlineUsers.includes(userName)) {
        onlineUsers.push(userName);
      }
      io.emit("onlineUsers", onlineUsers);
    });

    socket.on("disconnect", () => {
      onlineUsers = onlineUsers.filter((u) => u !== socket.userName);
      io.emit("onlineUsers", onlineUsers);
      console.log(`${socket.userName} is disconnected ${socket.id}`);
    });

    socket.on("sendMsg", async (newMsg) => {
      if (!socket.roomId) return;
      const newmsg = new Msg({
        roomId: socket.roomId,
        msg: newMsg.msg,
        sender: newMsg.sender,
        edited: newMsg.edited || false,
        imageInfo: false,
        image: "",
      });
      await newmsg.save();

      io.to(socket.roomId).emit("newMsg", newmsg);
    });

    socket.on("sendImage", async (newImage) => {
      if (!socket.roomId) return;
      const newImageMsg = new Msg({
        roomId: socket.roomId,
        msg: newImage.msg || "image",
        sender: newImage.sender,
        edited: newImage.edited || false,
        imageInfo: true,
        image: newImage.image,
      });
      await newImageMsg.save();
      io.to(socket.roomId).emit("newImage", newImageMsg);
    });

    socket.on("editMsg", async (editMsg) => {
      if (!socket.roomId) return;
      const neweditMsg = await Msg.findByIdAndUpdate(
        editMsg.id,
        {
          msg: editMsg.msg,
          edited: true,
        },
        { new: true },
      );

      io.to(socket.roomId).emit("editMsg", neweditMsg);
    });

    socket.on("deleteMsg", async (deleteMsgId) => {
      if (!socket.roomId) return;
      await Msg.findByIdAndDelete(deleteMsgId);
      io.to(socket.roomId).emit("deleteMsg", deleteMsgId);
    });
  });
}
