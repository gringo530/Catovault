import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import {
  Music,
  ArrowLeft,
  Edit,
  Trash2,
  Play,
  Pause,
  User,
  Calendar,
  Tag,
  Disc,
  Clock,
  Hash,
  FileAudio,
  Image,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function TrackDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    fetchTrack();
  }, [id]);

  const fetchTrack = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/tracks/${id}`);
      setTrack(response.data);
    } catch (error) {
      console.error('Failed to fetch track:', error);
      toast.error('Track not found');
      navigate('/catalog');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_URL}/api/tracks/${id}`);
      toast.success('Track deleted successfully');
      navigate('/catalog');
    } catch (error) {
      toast.error('Failed to delete track');
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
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

  if (!track) return null;

  const metadata = track.metadata || {};

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in" data-testid="track-detail-page">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/catalog')}
            data-testid="back-button"
            className="text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
              Track Details
            </h1>
          </div>
          <div className="flex gap-2">
            <Link to={`/catalog/${id}/edit`}>
              <Button
                variant="outline"
                data-testid="edit-track-button"
                className="border-zinc-700 hover:border-[#E63946] hover:text-[#E63946] rounded-sm"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(true)}
              data-testid="delete-track-button"
              className="border-zinc-700 hover:border-red-500 hover:text-red-500 rounded-sm"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Artwork & Audio */}
          <div className="space-y-6">
            <Card className="bg-[#121212] border-zinc-800 rounded-sm overflow-hidden">
              <div className="aspect-square bg-zinc-900 relative">
                {track.artwork_file ? (
                  <img
                    src={`${API_URL}/api/files/artwork/${track.artwork_file}`}
                    alt={track.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music className="w-24 h-24 text-zinc-700" />
                  </div>
                )}
                {track.audio_file && (
                  <button
                    onClick={togglePlay}
                    data-testid="play-button"
                    className="absolute bottom-4 right-4 w-14 h-14 bg-[#E63946] rounded-full flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 text-white" />
                    ) : (
                      <Play className="w-6 h-6 text-white ml-1" />
                    )}
                  </button>
                )}
              </div>
              {track.audio_file && (
                <audio
                  ref={audioRef}
                  src={`${API_URL}/api/files/audio/${track.audio_file}`}
                  onEnded={() => setIsPlaying(false)}
                />
              )}
            </Card>

            {/* File Status */}
            <Card className="bg-[#121212] border-zinc-800 rounded-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium uppercase tracking-wider text-zinc-500">
                  Files
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <FileAudio className="w-4 h-4" />
                    <span className="text-sm">Audio</span>
                  </div>
                  {track.audio_file ? (
                    <span className="text-xs px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded-sm">
                      Uploaded
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 bg-zinc-800 text-zinc-500 rounded-sm">
                      Missing
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Image className="w-4 h-4" />
                    <span className="text-sm">Artwork</span>
                  </div>
                  {track.artwork_file ? (
                    <span className="text-xs px-2 py-1 bg-emerald-500/10 text-emerald-500 rounded-sm">
                      Uploaded
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 bg-zinc-800 text-zinc-500 rounded-sm">
                      Missing
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Track Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card className="bg-[#121212] border-zinc-800 rounded-sm">
              <CardHeader className="border-b border-zinc-800">
                <CardTitle className="text-lg font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
                  Track Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-bold text-white" style={{ fontFamily: 'Oswald, sans-serif' }}>
                      {track.title}
                    </h2>
                    {track.featured_artists && (
                      <p className="text-zinc-500 mt-1">ft. {track.featured_artists}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    <div>
                      <div className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wider mb-1">
                        <User className="w-3 h-3" />
                        Artist
                      </div>
                      <p className="text-white font-medium">{track.artist_name}</p>
                    </div>

                    {track.genre && (
                      <div>
                        <div className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wider mb-1">
                          <Tag className="w-3 h-3" />
                          Genre
                        </div>
                        <p className="text-white font-medium">{track.genre}</p>
                      </div>
                    )}

                    {track.album && (
                      <div>
                        <div className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wider mb-1">
                          <Disc className="w-3 h-3" />
                          Album
                        </div>
                        <p className="text-white font-medium">{track.album}</p>
                      </div>
                    )}

                    {track.release_date && (
                      <div>
                        <div className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wider mb-1">
                          <Calendar className="w-3 h-3" />
                          Release Date
                        </div>
                        <p className="text-white font-medium">
                          {new Date(track.release_date).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  {track.tags && track.tags.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wider mb-2">
                        <Hash className="w-3 h-3" />
                        Tags
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {track.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-1 bg-[#E63946]/10 text-[#E63946] rounded-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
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
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {metadata.isrc && (
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">ISRC</p>
                      <p className="text-white font-mono text-sm">{metadata.isrc}</p>
                    </div>
                  )}

                  {metadata.duration && (
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Duration</p>
                      <p className="text-white">{metadata.duration}</p>
                    </div>
                  )}

                  {metadata.bpm && (
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">BPM</p>
                      <p className="text-white">{metadata.bpm}</p>
                    </div>
                  )}

                  {metadata.key && (
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Key</p>
                      <p className="text-white">{metadata.key}</p>
                    </div>
                  )}

                  {metadata.producer_credits && (
                    <div className="col-span-2 md:col-span-3">
                      <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Producer Credits</p>
                      <p className="text-white">{metadata.producer_credits}</p>
                    </div>
                  )}

                  {metadata.songwriter_credits && (
                    <div className="col-span-2 md:col-span-3">
                      <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Songwriter Credits</p>
                      <p className="text-white">{metadata.songwriter_credits}</p>
                    </div>
                  )}

                  {metadata.ownership_splits && (
                    <div className="col-span-2 md:col-span-3">
                      <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Ownership Splits</p>
                      <p className="text-white">{metadata.ownership_splits}</p>
                    </div>
                  )}

                  {!metadata.isrc && !metadata.duration && !metadata.bpm && !metadata.key && !metadata.producer_credits && !metadata.songwriter_credits && !metadata.ownership_splits && (
                    <div className="col-span-2 md:col-span-3 text-center py-4">
                      <p className="text-zinc-500">No metadata added yet</p>
                      <Link to={`/catalog/${id}/edit`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="mt-2 border-zinc-700 hover:border-[#E63946] hover:text-[#E63946] rounded-sm"
                        >
                          Add Metadata
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-zinc-900 border-zinc-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Track?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              This action cannot be undone. This will permanently delete "{track.title}" and all associated files from your catalog.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
              data-testid="confirm-delete-detail"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
