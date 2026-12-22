import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/api";
import { api_fastapi } from "../../api/api";
import { useParams, useNavigate } from "react-router-dom";
import "./WatchCourse.css";
import { Chatbot } from "../../components/index";
import { v4 as uuidv4 } from "uuid";

export default function WatchCourse() {
  const { id: course_id } = useParams();
  const navigate = useNavigate();
  const [selectedVideo, setSelectedVideo] = useState(null);
  const queryClient = useQueryClient();

  // Video controls
  const videoRef = useRef(null);
  const wrapperRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [transcript, setTranscript] = useState("");

  const conversationId = useRef(uuidv4());

  // FETCH COURSE
  const {
    data: courseResponse,
    isLoading: courseLoading,
    isError: courseError,
  } = useQuery({
    queryKey: ["course", course_id],
    queryFn: async () => {
      const res = await api.get(`/course/getcourse/${course_id}`);
      return res.data;
    },
    enabled: !!course_id,
    staleTime: 5 * 60 * 1000,
  });

  const course = courseResponse || {};

  // SET FIRST VIDEO

  useEffect(() => {
    const firstVideo = course?.courseVideos?.[0]?.videos?.[0];

    if (firstVideo && !selectedVideo) {
      setSelectedVideo(firstVideo);
    }
  }, [course, selectedVideo]);

  // FETCH PROGRESS
  const { data: progressData, isLoading: progressLoading } = useQuery({
    queryKey: ["course-progress", course_id],

    queryFn: async () => {
      const res = await api.get(`/progress/${course_id}`);
      return res.data;
    },

    enabled: !!course_id,
  });

  console.log(progressData);

  const progress = progressData?.percentage ?? 0;

  const completedVideos = progressData?.completedVideos ?? [];

  console.log(progress);
  console.log(completedVideos);

  // COMPLETE VIDEO MUTATION

  const completeVideoMutation = useMutation({
    mutationFn: async ({ courseId, videoId }) => {
      const res = await api.post("/progress/complete-video", {
        courseId,
        videoId,
      });

      return res.data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["course-progress", course_id],
      });
    },
  });

  // for video transcript

  useEffect(() => {
    if (!course_id || !selectedVideo?._id) return;
    const fetchtranscript = async () => {
      const res = await api_fastapi.post("/course/video/transcript", {
        course_id: course_id,
        video_id: selectedVideo?._id,
      });
      setTranscript(res.data);
    };

    setTimeout(() => {
      fetchtranscript();
    }, 1000);
  }, [selectedVideo?._id]);

  // VIDEO RESET

  useEffect(() => {
    if (videoRef.current) {
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(false);
      setSpeed(1);
    }
  }, [selectedVideo]);

  // PLAY / PAUSE LISTENERS

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, [selectedVideo]);

  // PLAY / PAUSE

  const togglePlay = () => {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused || video.ended) {
      video.play();
    } else {
      video.pause();
    }
  };

  // SKIP

  const skip = (sec) => {
    const video = videoRef.current;

    if (!video) return;

    video.currentTime = Math.max(
      0,
      Math.min(video.duration, video.currentTime + sec),
    );
  };

  // VOLUME

  const changeVolume = (change) => {
    const video = videoRef.current;

    if (!video) return;

    const newVolume = Math.max(0, Math.min(1, video.volume + change));

    video.volume = newVolume;
    setVolume(newVolume);
  };

  // SPEED

  const changeSpeed = (e) => {
    const video = videoRef.current;

    if (!video) return;

    const rate = Number(e.target.value);

    video.playbackRate = rate;
    setSpeed(rate);
  };

  // FULLSCREEN

  const fullscreen = () => {
    if (!wrapperRef.current) return;

    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  // FORMAT TIME

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);

    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // VIDEO METADATA

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;

    setDuration(video.duration);

    video.volume = volume;
    video.playbackRate = speed;
  };

  // SEEK

  const handleSeek = (e) => {
    const time = Number(e.target.value);

    videoRef.current.currentTime = time;

    setCurrentTime(time);
  };

  // COMPLETE VIDEO

  const completionTriggered = useRef(new Set());

  const markVideoCompleted = () => {
    if (!selectedVideo?._id) return;

    const videoId = String(selectedVideo._id);

    if (
      completedVideos.some((id) => String(id) === videoId) ||
      completionTriggered.current.has(videoId)
    ) {
      return;
    }

    completionTriggered.current.add(videoId);

    completeVideoMutation.mutate(
      {
        courseId: course_id,
        videoId,
      },
      {
        onError: () => {
          completionTriggered.current.delete(videoId);
        },
      },
    );
  };

  // WATCH PROGRESS

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;

    setCurrentTime(video.currentTime);

    if (!video.duration) return;

    const watchedPercentage = (video.currentTime / video.duration) * 100;

    if (watchedPercentage >= 90) {
      markVideoCompleted();
    }
  };

  // LOADING / ERROR

  if (courseLoading || progressLoading) {
    return <h1 className="loading-text">Loading...</h1>;
  }

  if (courseError) {
    return <h1>Failed to load course.</h1>;
  }

  // Q&A

  const goQAPage = () => {
    navigate(`/QAPage/${course_id}`);
  };

  const openChat = async () => {
    // Exit fullscreen so the sidebar can become visible
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    }

    setShowChat(true);
  };

  const closeChat = () => {
    setShowChat(false);
  };

  return (
    <div className="watch-page">
      {/* HEADER */}
      <div className="watch-header-actions">
        <button
          className="header-btn"
          onClick={() => setShowChat((prev) => !prev)}
        >
          {showChat ? "Close ASK WITH AI" : "ASK WITH AI"}
        </button>

        <button className="header-btn" onClick={goQAPage}>
          Q&A
        </button>
      </div>

      {/* COURSE PROGRESS */}
      <div className="course-progress-wrapper">
        <div className="course-progress-header">
          <h3>Course Progress</h3>
          <span>{Math.round(progress)}%</span>
        </div>

        <div className="course-progress-bar">
          <div
            className="course-progress-fill"
            style={{ width: `${progress}%` }}
          >
            <div className="progress-glow"></div>
          </div>
        </div>

        <p className="progress-text">
          {completedVideos.length} Videos Completed
        </p>
      </div>

      {/* MAIN CONTENT */}
      <div className="watch-main-content">
        {/* LEFT SIDE */}
        <div className="watch-left-content">
          {/* VIDEO PLAYER */}
          <div className="video-player-section">
            <h1 className="course-main-title">{course.title}</h1>

            {selectedVideo ? (
              <>
                <div className="video-wrapper" ref={wrapperRef}>
                  <video
                    ref={videoRef}
                    key={selectedVideo._id}
                    src={`${import.meta.env.VITE_CLOUDFRONT_URL}/${selectedVideo.lectureUrl}`}
                    className="main-video-player"
                    controls={false}
                    controlsList="nodownload"
                    disablePictureInPicture
                    playsInline
                    preload="metadata"
                    onContextMenu={(e) => e.preventDefault()}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                  />

                  <div className="video-click-layer" onClick={togglePlay} />

                  <div className="custom-controls">
                    <div className="progress-container">
                      <span>{formatTime(currentTime)}</span>

                      <input
                        type="range"
                        min="0"
                        max={duration || 0}
                        value={currentTime}
                        onChange={handleSeek}
                        className="progress-bar"
                      />

                      <span>{formatTime(duration)}</span>
                    </div>

                    <div className="controls-row">
                      <button onClick={() => skip(-10)}>⏪ 10s</button>

                      <button onClick={togglePlay}>
                        {isPlaying ? "⏸" : "▶"}
                      </button>

                      <button onClick={() => skip(10)}>10s ⏩</button>

                      <button onClick={() => changeVolume(-0.1)}>🔉</button>

                      <span className="volume-text">
                        {Math.round(volume * 100)}%
                      </span>

                      <button onClick={() => changeVolume(0.1)}>🔊</button>

                      <select value={speed} onChange={changeSpeed}>
                        <option value={0.5}>0.5x</option>
                        <option value={1}>1x</option>
                        <option value={1.5}>1.5x</option>
                        <option value={2}>2x</option>
                      </select>

                      <button onClick={fullscreen}>⛶</button>

                      <button className="ask-ai-btn" onClick={openChat}>
                        ✦ Ask with AI
                      </button>
                    </div>
                  </div>
                </div>

                <h2 className="current-video-title">{selectedVideo.title}</h2>
              </>
            ) : (
              <p>No video available</p>
            )}
          </div>

          {/* TRANSCRIPT */}
          <div className="transcript-section">
            <h3>Video Transcript</h3>

            <div className="transcript-content">
              {transcript || "Transcript not available."}
            </div>
          </div>

          {/* SUMMARY AND NOTES */}
          <div className="video-resource-actions">
            <button
              disabled={!selectedVideo?._id}
              onClick={() =>
                navigate(`/video/${course_id}/${selectedVideo._id}/summary`)
              }
            >
              Generate Summary
            </button>

            <button
              disabled={!selectedVideo?._id}
              onClick={() =>
                navigate(`/video/${course_id}/${selectedVideo._id}/note`)
              }
            >
              Generate Notes
            </button>
          </div>
        </div>

        {/* RIGHT SIDE: PLAYLIST OR AI CHAT */}
        {showChat ? (
          <div className="watch-chat-panel">
            <Chatbot
              course_id={course_id}
              conversation_id={conversationId.current}
              onClose={closeChat}
              video_id={selectedVideo?._id}
            />
          </div>
        ) : (
          <div className="playlist-sidebar">
            <h2 className="playlist-title">Course Content</h2>

            {course?.courseVideos?.map((section, sIndex) => (
              <div className="playlist-section" key={sIndex}>
                <h3 className="section-title">
                  Section {sIndex + 1}: {section.sectionTitle}
                </h3>

                {section?.videos?.map((video, vIndex) => (
                  <div
                    key={video._id}
                    className={`playlist-video-card ${
                      selectedVideo?._id === video._id ? "active-video" : ""
                    } ${
                      completedVideos.includes(video._id)
                        ? "completed-video"
                        : ""
                    }`}
                    onClick={() => setSelectedVideo(video)}
                  >
                    <span>
                      {completedVideos.includes(video._id)
                        ? "✓"
                        : `Lecture ${vIndex + 1}`}
                    </span>

                    <p>{video.title}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
