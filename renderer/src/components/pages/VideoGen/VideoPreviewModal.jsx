// renderer/src/components/pages/VideoGen/VideoPreviewModal.jsx
import React from 'react';
import { X, Download, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import ClayButton from '../../ClayButton';

const VideoPreviewModal = ({ task, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const videoRef = useRef(null);

  // 视频控制
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleSeek = (e) => {
    const value = e.target.value;
    if (videoRef.current) {
      videoRef.current.currentTime = (value / 100) * duration;
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="video-preview-modal-overlay">
      <div className="video-preview-modal clay-card">
        {/* 模态框头部 */}
        <div className="modal-header">
          <div>
            <h2 className="text-xl font-bold">视频预览</h2>
            <p className="text-text-secondary">{task.productName}</p>
          </div>
          <button onClick={onClose} className="close-button">
            <X size={24} />
          </button>
        </div>

        {/* 视频播放器 */}
        <div className="video-player-container">
          <video
            ref={videoRef}
            src={task.videoUrl || '/placeholder-video.mp4'}
            className="video-player"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleTimeUpdate}
            onEnded={() => setIsPlaying(false)}
            onClick={togglePlay}
          />
          
          {/* 视频控制器 */}
          <div className="video-controls">
            <button onClick={togglePlay} className="control-button">
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
            
            <div className="time-display">
              <span>{formatTime(currentTime)}</span>
              <span> / </span>
              <span>{formatTime(duration)}</span>
            </div>
            
            <input
              type="range"
              min="0"
              max="100"
              value={duration ? (currentTime / duration) * 100 : 0}
              onChange={handleSeek}
              className="seek-bar"
            />
            
            <button onClick={toggleMute} className="control-button">
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>
        </div>

        {/* 视频信息 */}
        <div className="video-info">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">分辨率:</span>
              <span className="info-value">{task.resolution}</span>
            </div>
            <div className="info-item">
              <span className="info-label">时长:</span>
              <span className="info-value">{formatTime(duration || task.duration)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">大小:</span>
              <span className="info-value">{task.fileSize || '--'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">格式:</span>
              <span className="info-value">{task.outputFormat}</span>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="modal-actions">
          <ClayButton
            variant="secondary"
            onClick={onClose}
          >
            关闭
          </ClayButton>
          
          {task.videoUrl && (
            <ClayButton
              variant="primary"
              leftIcon={Download}
              onClick={() => {
                if (window.electronAPI) {
                  window.electronAPI.downloadVideo(task.id);
                }
              }}
            >
              下载视频
            </ClayButton>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoPreviewModal;