// 模拟 TTS 播放状态
let isPlaying = false;
let currentTimeout: NodeJS.Timeout | null = null;

/**
 * 播放 TTS 语音并同步输出字幕
 * @param text 需要朗读的文本
 * @param onSubtitleUpdate 字幕更新回调
 * @param onComplete 播放完成回调
 */
export const playTTS = (
  text: string, 
  onSubtitleUpdate: (text: string) => void,
  onComplete: () => void
) => {
  isPlaying = true;
  
  // ---------------------------------------------------------
  // ⚠️ 后端对接说明：
  // 这里目前使用 setTimeout 模拟打字机效果和语音延迟。
  // 实际接入时，请将此处替换为对后端的 fetch 调用：
  // 
  // fetch('/api/tts', { method: 'POST', body: JSON.stringify({ text }) })
  //   .then(res => res.blob())
  //   .then(blob => {
  //      const audio = new Audio(URL.createObjectURL(blob));
  //      audio.play();
  //      onSubtitleUpdate(text); // 立即显示全量字幕
  //      audio.onended = onComplete;
  //   })
  // ---------------------------------------------------------

  const words = text.split(/(?<=[。，！？])/); // 按标点符号简单分句
  let currentIndex = 0;
  let currentText = "";

  const playNext = () => {
    if (!isPlaying) return;
    
    if (currentIndex < words.length) {
      currentText += words[currentIndex];
      onSubtitleUpdate(currentText);
      currentIndex++;
      
      // 模拟语音朗读时间 (每个字大概 200ms)
      const delay = words[currentIndex - 1].length * 200;
      currentTimeout = setTimeout(playNext, delay);
    } else {
      setTimeout(() => {
        isPlaying = false;
        onComplete();
      }, 1000);
    }
  };

  playNext();
};

export const stopTTS = () => {
  isPlaying = false;
  if (currentTimeout) {
    clearTimeout(currentTimeout);
  }
  // 如果接入了真实 Audio，这里需要 audio.pause()
};
