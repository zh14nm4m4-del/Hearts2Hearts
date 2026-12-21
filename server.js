import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3001;
const API_KEY = process.env.YOUTUBE_API_KEY;
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

async function youtubeRequest(endpoint, params) {
  const url = new URL(`${BASE_URL}/${endpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });

  url.searchParams.set('key', API_KEY);

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'YouTube API request failed');
  }

  return data;
}

app.get('/api/youtube/videos', async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({ error: 'API key missing.' });
    }

    const channel = await youtubeRequest('channels', {
      part: 'contentDetails',
      forHandle: 'hearts2hearts.official',
    });

    const uploads = channel.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

    if (!uploads) {
      return res.status(404).json({ error: 'Channel not found.' });
    }

    const playlist = await youtubeRequest('playlistItems', {
      part: 'snippet,contentDetails',
      playlistId: uploads,
      maxResults: '50',
      pageToken: req.query.pageToken,
    });

    const ids = (playlist.items || [])
      .map(item => item.contentDetails?.videoId)
      .filter(Boolean);

    let videos = [];

    if (ids.length) {
      const details = await youtubeRequest('videos', {
        part: 'snippet,contentDetails,statistics',
        id: ids.join(','),
      });

      videos = details.items || [];
    }

    res.json({
      videos,
      nextPageToken: playlist.nextPageToken || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`YouTube backend running on port ${PORT}`);
});
