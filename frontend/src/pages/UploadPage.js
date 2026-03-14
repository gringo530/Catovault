import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Upload,
  Music,
  Image,
  X,
  Check,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const GENRES = [
  'Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Classical',
  'Country', 'Reggae', 'Latin', 'Metal', 'Folk', 'Blues', 'Soul', 'Funk',
  'Alternative', 'Indie', 'Gospel', 'World', 'Other'
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingArtwork, setUploadingArtwork] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [artworkFile, setArtworkFile] = useState(null);
  const [artworkPreview, setArtworkPreview] = useState(null);
  const [createdTrackId, setCreatedTrackId] = useState(null);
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

  const [tagInput, setTagInput] = useState('');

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

  const handleAudioSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
    }
  };

  const handleArtworkSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setArtworkFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setArtworkPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateTrack = async () => {
    if (!formData.title || !formData.artist_name) {
      toast.error('Please fill in required fields');
      return;
    }

    setSaving(true);

    try {
      const createData = {
        ...formData,
        metadata: {
          ...formData.metadata,
          bpm: formData.metadata.bpm ? parseInt(formData.metadata.bpm) : null,
        },
      };

      const response = await axios.post(`${API_URL}/api/tracks`, createData);
      setCreatedTrackId(response.data.id);
      toast.success('Track created! Now upload your files.');
      setStep(2);
    } catch (error) {
      console.error('Failed to create track:', error);
      toast.error('Failed to create track');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFiles = async () => {
    if (!createdTrackId) return;

    let audioSuccess = false;
    let artworkSuccess = false;

    // Upload audio
    if (audioFile) {
      setUploadingAudio(true);
      const audioFormData = new FormData();
      audioFormData.append('file', audioFile);

      try {
        await axios.post(`${API_URL}/api/tracks/${createdTrackId}/audio`, audioFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        audioSuccess = true;
      } catch (error) {
        toast.error(error.response?.data?.detail || 'Failed to upload audio');
      } finally {
        setUploadingAudio(false);
      }
    } else {
      audioSuccess = true;
    }

    // Upload artwork
    if (artworkFile) {
      setUploadingArtwork(true);
      const artworkFormData = new FormData();
      artworkFormData.append('file', artworkFile);

      try {
        await axios.post(`${API_URL}/api/tracks/${createdTrackId}/artwork`, artworkFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        artworkSuccess = true;
      } catch (error) {
        toast.error(error.response?.data?.detail || 'Failed to upload artwork');
      } finally {
        setUploadingArtwork(false);
      }
    } else {
      artworkSuccess = true;
    }

    if (audioSuccess && artworkSuccess) {
      toast.success('Track uploaded successfully!');
      navigate(`/catalog/${createdTrackId}`);
    }
  };

  const skipFileUpload = () => {
    navigate(`/catalog/${createdTrackId}`);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" data-testid="upload-page">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
            Upload Track
          </h1>
          <p className="text-zinc-500 mt-1">Add a new track to your catalog</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-[#E63946]' : 'text-zinc-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 1 ? 'bg-[#E63946] text-white' : 'bg-zinc-800 text-zinc-500'}`}>
              {step > 1 ? <Check className="w-4 h-4" /> : '1'}
            </div>
            <span className="font-medium">Track Info</span>
          </div>
          <div className="flex-1 h-px bg-zinc-800" />
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-[#E63946]' : 'text-zinc-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 2 ? 'bg-[#E63946] text-white' : 'bg-zinc-800 text-zinc-500'}`}>
              2
            </div>
            <span className="font-medium">Upload Files</span>
          </div>
        </div>

        {step === 1 ? (
          /* Step 1: Track Information */
          <div className="space-y-6">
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
                      placeholder="Song title"
                      data-testid="upload-title-input"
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
                      placeholder="Artist name"
                      data-testid="upload-artist-input"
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
                      data-testid="upload-featured-input"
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
                      placeholder="Album name"
                      data-testid="upload-album-input"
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
                      <SelectTrigger className="h-11 bg-zinc-900/50 border-zinc-800 rounded-sm" data-testid="upload-genre-select">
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
                      data-testid="upload-release-date-input"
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
                      data-testid="upload-tag-input"
                      className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                    />
                    <Button
                      type="button"
                      onClick={addTag}
                      variant="outline"
                      className="border-zinc-700 hover:border-[#E63946] rounded-sm"
                      data-testid="upload-add-tag-button"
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
                  Metadata (Optional)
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
                      data-testid="upload-isrc-input"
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
                      data-testid="upload-duration-input"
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
                      data-testid="upload-bpm-input"
                      className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      data-testid="upload-producer-input"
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
                      data-testid="upload-songwriter-input"
                      className="h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit */}
            <div className="flex justify-end">
              <Button
                onClick={handleCreateTrack}
                disabled={saving || !formData.title || !formData.artist_name}
                data-testid="upload-next-button"
                className="bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm"
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Next: Upload Files
                    <ArrowRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* Step 2: File Upload */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Artwork Upload */}
              <Card className="bg-[#121212] border-zinc-800 rounded-sm">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-lg font-bold uppercase tracking-tight flex items-center gap-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
                    <Image className="w-5 h-5 text-zinc-500" />
                    Artwork
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div
                    className="aspect-square bg-zinc-900 rounded-sm border-2 border-dashed border-zinc-800 hover:border-[#E63946] transition-colors cursor-pointer flex items-center justify-center overflow-hidden"
                    onClick={() => artworkInputRef.current?.click()}
                    data-testid="upload-artwork-zone"
                  >
                    {uploadingArtwork ? (
                      <Loader2 className="w-12 h-12 text-[#E63946] animate-spin" />
                    ) : artworkPreview ? (
                      <img src={artworkPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-6">
                        <Upload className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                        <p className="text-zinc-400">Click to upload artwork</p>
                        <p className="text-zinc-600 text-sm mt-1">JPG or PNG, 3000x3000px recommended</p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={artworkInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleArtworkSelect}
                    className="hidden"
                    data-testid="upload-artwork-input"
                  />
                  {artworkFile && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-emerald-500">
                      <Check className="w-4 h-4" />
                      {artworkFile.name}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Audio Upload */}
              <Card className="bg-[#121212] border-zinc-800 rounded-sm">
                <CardHeader className="border-b border-zinc-800">
                  <CardTitle className="text-lg font-bold uppercase tracking-tight flex items-center gap-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
                    <Music className="w-5 h-5 text-zinc-500" />
                    Audio File
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div
                    className="aspect-square bg-zinc-900 rounded-sm border-2 border-dashed border-zinc-800 hover:border-[#E63946] transition-colors cursor-pointer flex items-center justify-center"
                    onClick={() => audioInputRef.current?.click()}
                    data-testid="upload-audio-zone"
                  >
                    {uploadingAudio ? (
                      <Loader2 className="w-12 h-12 text-[#E63946] animate-spin" />
                    ) : audioFile ? (
                      <div className="text-center p-6">
                        <Check className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                        <p className="text-white font-medium truncate max-w-[200px]">{audioFile.name}</p>
                        <p className="text-zinc-500 text-sm mt-1">Click to change</p>
                      </div>
                    ) : (
                      <div className="text-center p-6">
                        <Upload className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                        <p className="text-zinc-400">Click to upload audio</p>
                        <p className="text-zinc-600 text-sm mt-1">WAV or MP3</p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/wav,audio/mpeg,audio/mp3"
                    onChange={handleAudioSelect}
                    className="hidden"
                    data-testid="upload-audio-input"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Submit */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={skipFileUpload}
                className="border-zinc-700 hover:border-zinc-600 rounded-sm"
                data-testid="upload-skip-button"
              >
                Skip for now
              </Button>
              <Button
                onClick={handleUploadFiles}
                disabled={uploadingAudio || uploadingArtwork}
                data-testid="upload-finish-button"
                className="bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm"
              >
                {uploadingAudio || uploadingArtwork ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </span>
                ) : (
                  'Complete Upload'
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
