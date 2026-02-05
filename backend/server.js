const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const app = express();

app.use(cors());
app.use(express.json());

const YT_DLP_PATH = process.env.HOME + '/yt-dlp';

app.get('/youtube/:videoId', (req, res) => {
  const videoId = req.params.videoId;
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  
  exec(`${YT_DLP_PATH} -j --skip-download "${url}"`, { maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
    if (error) {
      console.error('yt-dlp error:', stderr);
      return res.status(500).json({ error: 'Failed to fetch video info' });
    }
    
    try {
      const data = JSON.parse(stdout);
      res.json({
        title: data.title || '',
        description: data.description || '',
        thumbnail: data.thumbnail || '',
        author: data.uploader || data.channel || '',
        duration: data.duration || 0
      });
    } catch (e) {
      res.status(500).json({ error: 'Failed to parse video info' });
    }
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`YouTube API server running on port ${PORT}`);
});
