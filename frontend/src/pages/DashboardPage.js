import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  Music, 
  Disc, 
  Tag, 
  FileAudio, 
  Plus, 
  ArrowRight,
  Clock,
  TrendingUp
} from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/tracks/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Tracks',
      value: stats?.total_tracks || 0,
      icon: Music,
      color: 'text-[#E63946]',
      bgColor: 'bg-[#E63946]/10',
    },
    {
      title: 'Albums',
      value: stats?.total_albums || 0,
      icon: Disc,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Genres',
      value: stats?.total_genres || 0,
      icon: Tag,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      title: 'With Audio',
      value: stats?.tracks_with_audio || 0,
      icon: FileAudio,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
  ];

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
      <div className="space-y-8 animate-fade-in" data-testid="dashboard-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
              Dashboard
            </h1>
            <p className="text-zinc-500 mt-1">Overview of your music catalog</p>
          </div>
          <Link to="/upload">
            <Button
              data-testid="add-track-button"
              className="bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm transition-all duration-200 hover:shadow-[0_0_25px_rgba(230,57,70,0.5)]"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Track
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <Card
              key={stat.title}
              className="bg-[#121212] border-zinc-800 hover:border-zinc-700 transition-colors rounded-sm"
              style={{ animationDelay: `${index * 0.1}s` }}
              data-testid={`stat-card-${stat.title.toLowerCase().replace(' ', '-')}`}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold" style={{ fontFamily: 'Oswald, sans-serif' }}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-sm flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Tracks & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Tracks */}
          <Card className="lg:col-span-2 bg-[#121212] border-zinc-800 rounded-sm">
            <CardHeader className="border-b border-zinc-800 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold uppercase tracking-tight flex items-center gap-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
                  <Clock className="w-5 h-5 text-zinc-500" />
                  Recent Tracks
                </CardTitle>
                <Link to="/catalog">
                  <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white" data-testid="view-all-tracks">
                    View All
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {stats?.recent_tracks && stats.recent_tracks.length > 0 ? (
                <div className="divide-y divide-zinc-800">
                  {stats.recent_tracks.map((track, index) => (
                    <Link
                      key={track.id}
                      to={`/catalog/${track.id}`}
                      className="flex items-center gap-4 p-4 hover:bg-zinc-900/50 transition-colors"
                      data-testid={`recent-track-${index}`}
                    >
                      <div className="w-12 h-12 bg-zinc-800 rounded-sm flex items-center justify-center flex-shrink-0">
                        {track.artwork_file ? (
                          <img
                            src={`${API_URL}/api/files/artwork/${track.artwork_file}`}
                            alt={track.title}
                            className="w-full h-full object-cover rounded-sm"
                          />
                        ) : (
                          <Music className="w-5 h-5 text-zinc-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate">{track.title}</p>
                        <p className="text-sm text-zinc-500 truncate">{track.artist_name}</p>
                      </div>
                      <div className="hidden sm:block">
                        {track.genre && (
                          <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded-sm">
                            {track.genre}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Music className="w-12 h-12 text-zinc-700 mb-4" />
                  <p className="text-zinc-500">No tracks yet</p>
                  <Link to="/upload" className="mt-4">
                    <Button
                      size="sm"
                      className="bg-[#E63946] hover:bg-red-600 text-white rounded-sm"
                      data-testid="upload-first-track"
                    >
                      Upload Your First Track
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="bg-[#121212] border-zinc-800 rounded-sm">
            <CardHeader className="border-b border-zinc-800 pb-4">
              <CardTitle className="text-lg font-bold uppercase tracking-tight flex items-center gap-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
                <TrendingUp className="w-5 h-5 text-zinc-500" />
                Catalog Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {/* Genres */}
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Top Genres</p>
                <div className="flex flex-wrap gap-2">
                  {stats?.genres && stats.genres.length > 0 ? (
                    stats.genres.slice(0, 5).map((genre) => (
                      <span
                        key={genre}
                        className="text-xs px-2 py-1 bg-zinc-800 text-zinc-400 rounded-sm"
                      >
                        {genre}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-600 text-sm">No genres yet</span>
                  )}
                </div>
              </div>

              {/* Albums */}
              <div>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Albums</p>
                <div className="flex flex-wrap gap-2">
                  {stats?.albums && stats.albums.length > 0 ? (
                    stats.albums.slice(0, 5).map((album) => (
                      <span
                        key={album}
                        className="text-xs px-2 py-1 bg-[#E63946]/10 text-[#E63946] rounded-sm"
                      >
                        {album}
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-600 text-sm">No albums yet</span>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-4 border-t border-zinc-800 space-y-2">
                <Link to="/upload" className="block">
                  <Button
                    variant="outline"
                    className="w-full justify-start border-zinc-800 hover:border-[#E63946] hover:text-[#E63946] rounded-sm"
                    data-testid="quick-upload"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Track
                  </Button>
                </Link>
                <Link to="/export" className="block">
                  <Button
                    variant="outline"
                    className="w-full justify-start border-zinc-800 hover:border-[#E63946] hover:text-[#E63946] rounded-sm"
                    data-testid="quick-export"
                  >
                    <FileAudio className="w-4 h-4 mr-2" />
                    Export Catalog
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
