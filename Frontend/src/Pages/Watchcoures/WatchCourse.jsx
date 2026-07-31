import { useEffect, useState } from "react";
import api from "../../api/api";
import { useParams } from "react-router-dom";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./WatchCourse.css";

export default function WatchCourse() {
  const [course, setCourse] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const navigate = useNavigate();
  const { id: course_id } = useParams();

  // video controls
  const videoRef = useRef(null);
  const wrapperRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);
  const [completedVideos, setCompletedVideos] = useState([]);

  // fetch course info function
  const fetchcourse = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/course/getcourse/${course_id}`);
      setCourse(res.data);

      // set first video as default
      const firstVideo = res.data?.courseVideos?.[0]?.videos?.[0];
      if (firstVideo) {
        setSelectedVideo(firstVideo);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // INITIAL PAGE LOAD
  useEffect(() => {
    fetchcourse();
    fetchProgress();
  }, []);

  // RESET VIDEO PLAYER WHEN
  // USER CHANGES VIDEO
  useEffect(() => {
    if (videoRef.current) {
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(false);
      setSpeed(1);
    }
  }, [selectedVideo]);

  // VIDEO PLAY / PAUSE LISTENERS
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

  // PLAY / PAUSE VIDEO
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      video.play();
    } else {
      video.pause();
    }
  };

  // SKIP VIDEO FORWARD/BACKWARD
  const skip = (sec) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.max(
      0,
      Math.min(video.duration, video.currentTime + sec),
    );
  };

  // CHANGE VOLUME
  const changeVolume = (change) => {
    const video = videoRef.current;
    if (!video) return;

    const newVolume = Math.max(0, Math.min(1, video.volume + change));
    video.volume = newVolume;
    setVolume(newVolume);
  };

  // CHANGE PLAYBACK SPEED
  const changeSpeed = (e) => {
    const video = videoRef.current;
    if (!video) return;

    const rate = Number(e.target.value);
    video.playbackRate = rate;
    setSpeed(rate);
  };

  // FULLSCREEN TOGGLE
  const fullscreen = () => {
    if (!wrapperRef.current) return;

    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  // FORMAT VIDEO TIME
  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // VIDEO METADATA LOADED
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      setDuration(video.duration);
      video.volume = volume;
      video.playbackRate = speed;
    }
  };

  // SEEK VIDEO TIMELINE
  const handleSeek = (e) => {
    const time = Number(e.target.value);
    videoRef.current.currentTime = time;
    setCurrentTime(time);
  };

  if (loading) return <h1 className="loading-text">Loading...</h1>;

  // NAVIGATE TO Q&A PAGE
  const goQAPage = () => {
    navigate(`/QAPage/${course_id}`);
  };

  // MARK VIDEO AS COMPLETED
  const markVideoCompleted = async () => {
    try {
      if (!selectedVideo?._id || completedVideos.includes(selectedVideo._id)) {
        return;
      }

      const res = await api.post("/progress/complete-video", {
        courseId: course_id,
        videoId: selectedVideo._id,
      });

      setCompletedVideos(res.data.completedVideos);
      setProgress(res.data.percentage);
    } catch (error) {
      console.log(error);
    }
  };

  // FETCH STUDENT PROGRESS
  const fetchProgress = async () => {
    try {
      const res = await api.get(`/progress/${course_id}`);

      setProgress(res.data.percentage || 0);
      setCompletedVideos(res.data.completedVideos || []);
    } catch (error) {
      console.log(error);
    }
  };

  // TRACK WATCH PROGRESS
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;

    setCurrentTime(video.currentTime);

    const watchedPercentage = (video.currentTime / video.duration) * 100;

    if (watchedPercentage >= 90) {
      markVideoCompleted();
    }
  };

  return (
    <div className="watch-page">
      {/* Header Actions */}
      <div className="watch-header-actions">
        <button className={`header-btn `} onClick={goQAPage}>
          Q&A
        </button>
      </div>

      {/* Progress Section */}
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

      {/* Left side video player */}
      <div className="video-player-section">
        <h1 className="course-main-title">{course.title}</h1>

        {selectedVideo ? (
          <>
            <div className="video-wrapper" ref={wrapperRef}>
              <video
                ref={videoRef}
                key={selectedVideo}
                className="main-video-player"
                controls={false}
                controlsList="nodownload"
                disablePictureInPicture
                playsInline
                preload="metadata"
                onContextMenu={(e) => e.preventDefault()}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
              >
                <source
                  src={`${import.meta.env.VITE_CLOUDFRONT_URL}/${selectedVideo.lectureUrl}`}
                  type="video/mp4"
                />
              </video>
              <div className="video-click-layer" onClick={togglePlay}></div>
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
                  <button onClick={togglePlay}>{isPlaying ? "⏸" : "▶"}</button>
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
                </div>
              </div>
            </div>
            <h2 className="current-video-title">{selectedVideo.title}</h2>
          </>
        ) : (
          <p>No video available</p>
        )}
      </div>

      {/* Right side playlist */}
      <div className="playlist-sidebar">
        <h2 className="playlist-title">Course Content</h2>

        {course?.courseVideos?.map((section, sIndex) => (
          <div className="playlist-section" key={sIndex}>
            <h3 className="section-title">
              Section {sIndex + 1}: {section.sectionTitle}
            </h3>

            {section?.videos?.map((video, vIndex) => (
              <div
                key={vIndex}
                className={`playlist-video-card ${
                  selectedVideo?.lectureUrl === video.lectureUrl
                    ? "active-video"
                    : ""
                } ${
                  completedVideos.includes(video._id) ? "completed-video" : ""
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
    </div>
  );
}
