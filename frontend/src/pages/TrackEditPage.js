import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  ArrowLeft,
  Save,
  Upload,
  Music,
  Image,
  X,
  Check,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const GENRES = [
  'Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical',
  'Country', 'Reggae', 'Latin', 'Metal', 'Folk', 'Blues', 'Soul', 'Funk',
  'Alternative', 'Indie', 'Gospel', 'World', 'Other'
];

export default function TrackEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingArtwork, setUploadingArtwork] = useState(false);
  const audioInputRef = useRef(null);
  const artworkInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    artist_name: '',
    featured_artists: '',
    release_date: '',
    genre: '',
    album: '',
    tags: [],
    metadata: {
      isrc: '',
      producer_credits: '',
      songwriter_credits: '',
      ownership_splits: '',
      duration: '',
      bpm: '',
      key: '',
    },
  });

  const [track, setTrack] = useState(null);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    fetchTrack();
  }, [id]);

  const fetchTrack = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/tracks/${id}`);
      const trackData = response.data;
      setTrack(trackData);
      setFormData({
        title: trackData.title || '',
        artist_name: trackData.artist_name || '',
        featured_artists: trackData.featured_artists || '',
        release_date: trackData.release_date || '',
        genre: trackData.genre || '',
        album: trackData.album || '',
        tags: trackData.tags || [],
        metadata: {
          isrc: trackData.metadata?.isrc || '',
          producer_credits: trackData.metadata?.producer_credits || '',
          songwriter_credits: trackData.metadata?.songwriter_credits || '',
          ownership_splits: trackData.metadata?.ownership_splits || '',
          duration: trackData.metadata?.duration || '',
          bpm: trackData.metadata?.bpm || '',
          key: trackData.metadata?.key || '',
        },
      });
    } catch (error) {
      console.error('Failed to fetch track:', error);
      toast.error('Track not found');
      navigate('/catalog');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMetadataChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      metadata: { ...prev.metadata, [name]: value },
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const updateData = {
        ...formData,
        metadata: {
          ...formData.metadata,
          bpm: formData.metadata.bpm ? parseInt(formData.metadata.bpm) : null,
        },
      };

      await axios.put(`${API_URL}/api/tracks/${id}`, updateData);
      toast.success('Track updated successfully');
      navigate(`/catalog/${id}`);
    } catch (error) {
      console.error('Failed to update track:', error);
      toast.error('Failed to update track');
    } finally {
      setSaving(false);
    }
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAudio(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`${API_URL}/api/tracks/${id}/audio`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Audio uploaded successfully');
      fetchTrack();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to upload audio');
    } finally {
      setUploadingAudio(false);
    }
  };

  const handleArtworkUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingArtwork(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`${API_URL}/api/tracks/${id}/artwork`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Artwork uploaded successfully');
      fetchTrack();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to upload artwork');
    } finally {
      setUploadingArtwork(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-zinc-700 border-t-[#E63946] rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in" data-testid="track-edit-page">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/catalog/${id}`)}
            data-testid="back-button"
            className="text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
              Edit Track
            </h1>
            <p className="text-zinc-500 mt-1">{formData.title}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* File Uploads */}
            <div className="space-y-6">
              {/* Artwork Upload */}
              <Card className="bg-[#121212] border-zinc-800 rounded-sm overflow-hidden">
                <div
                  className="aspect-square bg-zinc-900 relative cursor-pointer group"
                  onClick={() => artworkInputRef.current?.click()}
                >
                  {track?.artwork_file ? (
                    <img
                      src={`${API_URL}/api/files/artwork/${track.artwork_file}`}
                      alt="Artwork"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <Image className="w-16 h-16 text-zinc-700 mb-2" />
                      <p className="text-zinc-500 text-sm">Click to upload artwork</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {uploadingArtwork ? (
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    ) : (
                      <div className="text-center">
                        <Upload className="w-8 h-8 text-white mx-auto mb-2" />
                        <p className="text-white text-sm">Change Artwork</p>
                      </div>
                    )}
                  </div>
                </div>
                <input
                  ref={artworkInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleArtworkUpload}
                  className="hidden"
                  data-testid="artwork-input"
                />
                <CardContent className="p-4">
                  <p className="text-xs text-zinc-500 text-center">JPG or PNG, recommended 3000x3000px</p>
                </CardContent>
              </Card>

              {/* Audio Upload */}
              <Card className="bg-[#121212] border-zinc-800 rounded-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium uppercase tracking-wider text-zinc-500">
                    Audio File
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className="border-2 border-dashed border-zinc-800 rounded-sm p-6 text-center cursor-pointer hover:border-[#E63946] transition-colors"
                    onClick={() => audioInputRef.current?.click()}
                    data-testid="audio-upload-zone"
                  >
                    {uploadingAudio ? (
                      <Loader2 className="w-8 h-8 text-[#E63946] mx-auto animate-spin" />
                    ) : track?.audio_file ? (
                      <div className="flex items-center justify-center gap-2">
                        <Check className="w-5 h-5 text-emerald-500" />
                        <span className="text-zinc-400">Audio uploaded</span>
                      </div>
                    ) : (
                      <>
                        <Music className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                        <p className="text-zinc-400 text-sm">Click to upload audio</p>
                        <p className="text-zinc-600 text-xs mt-1">WAV or MP3</p>
                      </>
                    )}
                  </div>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/wav,audio/mpeg,audio/mp3"
                    onChange={handleAudioUpload}
                    className="hidden"
                    data-testid="audio-input"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Form Fields */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info */}
              <Card className="bg-[#121212] border-zinc-800 rounded-sm">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-lg font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Title *
                      </Label>
                      <Input
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        data-testid="title-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="artist_name" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Artist Name *
                      </Label>
                      <Input
                        id="artist_name"
                        name="artist_name"
                        value={formData.artist_name}
                        onChange={handleChange}
                        required
                        data-testid="artist-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="featured_artists" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Featured Artists
                      </Label>
                      <Input
                        id="featured_artists"
                        name="featured_artists"
                        value={formData.featured_artists}
                        onChange={handleChange}
                        placeholder="e.g., Artist A, Artist B"
                        data-testid="featured-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="album" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Album
                      </Label>
                      <Input
                        id="album"
                        name="album"
                        value={formData.album}
                        onChange={handleChange}
                        data-testid="album-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="genre" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Genre
                      </Label>
                      <Select
                        value={formData.genre}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, genre: value }))}
                      >
                        <SelectTrigger className="h-11 bg-zinc-900/50 border-zinc-800 rounded-sm" data-testid="genre-select">
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800">
                          {GENRES.map((genre) => (
                            <SelectItem key={genre} value={genre} className="text-zinc-300 focus:bg-zinc-800 focus:text-white">
                              {genre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="release_date" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Release Date
                      </Label>
                      <Input
                        id="release_date"
                        name="release_date"
                        type="date"
                        value={formData.release_date}
                        onChange={handleChange}
                        data-testid="release-date-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="space-y-2">
                    <Label className="text-zinc-400 uppercase text-xs tracking-wider">Tags</Label>
                    <div className="flex gap-2">
                      <Input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        placeholder="Add a tag"
                        data-testid="tag-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                      <Button
                        type="button"
                        onClick={addTag}
                        variant="outline"
                        className="border-zinc-700 hover:border-[#E63946] rounded-sm"
                        data-testid="add-tag-button"
                      >
                        Add
                      </Button>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {formData.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-[#E63946]/10 text-[#E63946] rounded-sm"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="hover:text-red-300"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Metadata */}
              <Card className="bg-[#121212] border-zinc-800 rounded-sm">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-lg font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
                    Metadata
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="isrc" className="text-zinc-400 uppercase text-xs tracking-wider">
                        ISRC Code
                      </Label>
                      <Input
                        id="isrc"
                        name="isrc"
                        value={formData.metadata.isrc}
                        onChange={handleMetadataChange}
                        placeholder="e.g., USRC17607839"
                        data-testid="isrc-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Duration
                      </Label>
                      <Input
                        id="duration"
                        name="duration"
                        value={formData.metadata.duration}
                        onChange={handleMetadataChange}
                        placeholder="e.g., 3:45"
                        data-testid="duration-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bpm" className="text-zinc-400 uppercase text-xs tracking-wider">
                        BPM
                      </Label>
                      <Input
                        id="bpm"
                        name="bpm"
                        type="number"
                        value={formData.metadata.bpm}
                        onChange={handleMetadataChange}
                        placeholder="e.g., 120"
                        data-testid="bpm-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="key" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Key
                      </Label>
                      <Input
                        id="key"
                        name="key"
                        value={formData.metadata.key}
                        onChange={handleMetadataChange}
                        placeholder="e.g., C Major"
                        data-testid="key-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ownership_splits" className="text-zinc-400 uppercase text-xs tracking-wider">
                        Ownership Splits
                      </Label>
                      <Input
                        id="ownership_splits"
                        name="ownership_splits"
                        value={formData.metadata.ownership_splits}
                        onChange={handleMetadataChange}
                        placeholder="e.g., 50/50"
                        data-testid="ownership-input"
                        className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="producer_credits" className="text-zinc-400 uppercase text-xs tracking-wider">
                      Producer Credits
                    </Label>
                    <Input
                      id="producer_credits"
                      name="producer_credits"
                      value={formData.metadata.producer_credits}
                      onChange={handleMetadataChange}
                      placeholder="e.g., Produced by..."
                      data-testid="producer-input"
                      className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="songwriter_credits" className="text-zinc-400 uppercase text-xs tracking-wider">
                      Songwriter Credits
                    </Label>
                    <Input
                      id="songwriter_credits"
                      name="songwriter_credits"
                      value={formData.metadata.songwriter_credits}
                      onChange={handleMetadataChange}
                      placeholder="e.g., Written by..."
                      data-testid="songwriter-input"
                      className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Submit */}
              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/catalog/${id}`)}
                  className="border-zinc-700 hover:border-zinc-600 rounded-sm"
                  data-testid="cancel-button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  data-testid="save-button"
                  className="bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm"
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Save className="w-4 h-4" />
                      Save Changes
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
}
