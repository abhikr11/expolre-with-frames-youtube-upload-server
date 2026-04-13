require('dotenv').config();
const express = require('express');
const multer = require('multer');
const { google } = require('googleapis');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const { Readable } = require('stream');

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024 * 1024 } });

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const oauth2Client = new google.auth.OAuth2(
  process.env.YOUTUBE_CLIENT_ID,
  process.env.YOUTUBE_CLIENT_SECRET,
  process.env.YOUTUBE_REDIRECT_URI
);

async function getYouTubeAuth() {
  const { data } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'youtube_refresh_token')
    .single();
  if (!data?.value) throw new Error('No YouTube refresh token');
  oauth2Client.setCredentials({ refresh_token: data.value });
  return oauth2Client;
}

async function uploadToYouTube(fileBuffer, originalName, title, description, auth) {
  const youtube = google.youtube({ version: 'v3', auth });
  const requestBody = {
    snippet: { title: title || originalName, description: description || '' },
    status: { privacyStatus: 'unlisted' },
  };
  const stream = Readable.from(fileBuffer);
  const response = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody,
    media: { body: stream, mimeType: 'video/mp4' },
  });
  return response.data.id;
}

async function addToPlaylist(youtubeVideoId, youtubePlaylistId, auth) {
  if (!youtubePlaylistId) return;
  const youtube = google.youtube({ version: 'v3', auth });
  await youtube.playlistItems.insert({
    part: ['snippet'],
    requestBody: {
      snippet: {
        playlistId: youtubePlaylistId,
        resourceId: { kind: 'youtube#video', videoId: youtubeVideoId },
      },
    },
  });
}

app.post('/upload', upload.single('video'), async (req, res) => {
  try {
    const file = req.file;
    const { title, description, playlist_id, youtube_playlist_id } = req.body;

    if (!file) return res.status(400).json({ error: 'No video file' });

    const auth = await getYouTubeAuth();
    const youtubeVideoId = await uploadToYouTube(file.buffer, file.originalname, title, description, auth);

    // Add to YouTube playlist only if a playlist ID is provided (existing video page)
    if (youtube_playlist_id && youtube_playlist_id.trim() !== '') {
      await addToPlaylist(youtubeVideoId, youtube_playlist_id, auth);
    }

    const thumbnailUrl = `https://img.youtube.com/vi/${youtubeVideoId}/maxresdefault.jpg`;

    // If a playlist_id is provided (existing video page), save to the 'videos' table
    if (playlist_id && playlist_id.trim() !== '') {
      const { data, error } = await supabase
        .from('videos')
        .insert([{
          playlist_id,
          youtube_video_id: youtubeVideoId,
          title: title || file.originalname,
          description: description || '',
          thumbnail_url: thumbnailUrl,
        }])
        .select();
      if (error) throw error;
      return res.json({ success: true, video: data[0] });
    }

    // Otherwise, just return the video metadata (for project videos)
    res.json({
      success: true,
      youtubeVideoId,
      title: title || file.originalname,
      description: description || '',
      thumbnail_url: thumbnailUrl,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));