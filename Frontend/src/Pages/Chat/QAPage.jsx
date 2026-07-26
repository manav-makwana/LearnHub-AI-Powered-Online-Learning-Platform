import "./QAPage.css";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import api from "../../api/api";
import { useSelector } from "react-redux";
import connectIo from "../../socket/socket";
import { MdDeleteOutline, MdOutlineEdit } from "react-icons/md";

export default function QAPage() {
  const navigate = useNavigate();
  const { id: course_id } = useParams();
  const socket = useRef(null);
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isImageMode, setIsImageMode] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState({});
  const userData = useSelector((state) => state.auth.userData);
  const [showpopup, setShowpopup] = useState(true);

  const goWatchCourse = () => {
    navigate(`/watchcourse/${course_id}`);
  };

  // fetch course
  const fetchCourse = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/course/getcourse/${course_id}`);
      setCourse(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [course_id, userData]);

  // ueeffect for socket
  useEffect(() => {
    socket.current = connectIo();

    socket.current.on("connect", () => {
      socket.current.emit("joinroom", {
        id: course_id,
        userName: userData.username,
      });
      socket.current.emit("online", userData.username);
    });

    socket.current.on("onlineUsers", (users) => {
      setOnlineUsers(users);
    });

    // for oldmsg
    socket.current.on("oldMsg", setMessages);

    // for newmsg
    socket.current.on("newMsg", (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    });

    // for editmsg
    socket.current.on("editMsg", (neweditMsg) => {
      setMessages((prev) =>
        prev.map((msg) => (msg._id === neweditMsg._id ? neweditMsg : msg)),
      );
    });

    // for delete msg
    socket.current.on("deleteMsg", (id) => {
      setMessages((prev) => prev.filter((msg) => msg._id !== id));
    });

    // for image
    socket.current.on("newImage", (newImageMsg) => {
      setMessages((prev) => [...prev, newImageMsg]);
    });

    return () => {
      socket.current.off("oldMsg");
      socket.current.off("newMsg");
      socket.current.off("editMsg");
      socket.current.off("deleteMsg");
      socket.current.off("newImage");
      socket.current.off("onlineUsers");
      socket.current.disconnect();
    };
  }, []);

  // handler for send msg
  const handleSend = () => {
    setLoading(true);
    if (!inputMsg.trim()) {
      setLoading(false);
      return;
    }

    if (editIndex !== null) {
      socket.current.emit("editMsg", {
        id: editIndex,
        msg: inputMsg.trim(),
      });

      setEditIndex(null);
    } else {
      socket.current.emit("sendMsg", {
        msg: inputMsg.trim(),
        sender: userData.username,
      });
    }
    setInputMsg("");
    setLoading(false);
  };

  // handler for editmsg
  const handleedit = (id) => {
    const editmsg = messages.find((msg) => msg._id === id);

    if (!editmsg || editmsg.imageInfo) return;

    setEditIndex(id);
    setInputMsg(editmsg.msg);
  };

  // handler for deletemsg
  const handledelete = (id) => {
    if (editIndex === id) {
      setEditIndex(null);
      setInputMsg("");
    }

    socket.current.emit("deleteMsg", id);
  };

  // handler to send and image and receive imageurl send to socket
  const handleImageSend = async () => {
    try {
      setLoading(true);

      if (!file) {
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append("image", file);

      const res = await api.post("/upload/image", formData);

      if (res.data.success) {
        socket.current.emit("sendImage", {
          image: res.data.image,
          sender: userData.username,
        });
      }

      setFile(null);
      setIsImageMode(false);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="qa-page">
      {showpopup ? (
        <div className="popup">
          <p>Questions will be attended by teachers and team members.</p>
          <p>Students can also answer questions to help others.</p>
          <button onClick={() => setShowpopup(false)}>Close</button>
        </div>
      ) : (
        <div className="app">
          <div className="QAPage-header-actions">
            <h1>Q&A</h1>
            <button className="QAPage-header-btn" onClick={goWatchCourse}>
              watch course
            </button>
          </div>
          {/* HEADER */}
          <div className="QAPage-header">
            {/* avatar */}
            <div className="avatar">
              {course?.title?.charAt(0).toUpperCase()}
            </div>

            <div className="header-info">
              <span className="username">{course?.title}</span>

              {/* status for online and offline and whose typing */}
              <span className="status">
                {onlineUsers.length
                  ? onlineUsers.length + " " + "online"
                  : "offline"}
              </span>
            </div>
          </div>

          {/* MESSAGES */}
          <div className="chat-box">
            {messages.map((msg, index) => (
              <div
                key={msg._id}
                className={
                  msg.sender === userData.username
                    ? "message right"
                    : "message left"
                }
              >
                <div className="message-top">
                  {msg.imageInfo ? (
                    <img src={msg.image} alt="chat" className="chat-img" />
                  ) : (
                    <span className="msg">{msg.msg}</span>
                  )}

                  {(msg.sender === userData.username ||
                    course.owner === userData._id) &&
                    !msg.imageInfo && (
                      <div className="actions">
                        <span onClick={() => handleedit(msg._id)}>
                          <MdOutlineEdit />
                        </span>
                        <span onClick={() => handledelete(msg._id)}>
                          <MdDeleteOutline />
                        </span>
                      </div>
                    )}

                  {(msg.sender === userData.username ||
                    course.owner === userData._id) &&
                    msg.imageInfo && (
                      <div className="actions">
                        <span onClick={() => handledelete(msg._id)}>
                          <MdDeleteOutline />
                        </span>
                      </div>
                    )}
                </div>

                <div className="message-bottom">
                  <span>{msg.sender}</span>
                  <span>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {msg.edited && <span>Edited</span>}
                </div>
              </div>
            ))}
          </div>

          {/* INPUT */}
          <div className="msginput-box">
            {!isImageMode ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="msgform"
              >
                <button
                  type="button"
                  onClick={() => setIsImageMode(true)}
                  className="plus-btn"
                  disabled={loading}
                >
                  + image
                </button>

                <input
                  type="text"
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  placeholder="Type message..."
                />
                <button type="submit" disabled={loading}>
                  Send
                </button>
              </form>
            ) : (
              <div className="image-form">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files[0])}
                />

                <button onClick={handleImageSend} disabled={loading}>
                  {loading ? "uploading..." : "upload"}
                </button>
                <button
                  onClick={() => setIsImageMode(false)}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
