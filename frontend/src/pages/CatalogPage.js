import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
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
import {
  Music,
  Search,
  Plus,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  ArrowUpDown,
  Grid,
  List,
  Filter,
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function CatalogPage() {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [albumFilter, setAlbumFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('table');
  const [genres, setGenres] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [deleteTrackId, setDeleteTrackId] = useState(null);
  const navigate = useNavigate();

  const fetchTracks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (genreFilter && genreFilter !== 'all') params.append('genre', genreFilter);
      if (albumFilter && albumFilter !== 'all') params.append('album', albumFilter);
      params.append('sort_by', sortBy);
      params.append('sort_order', sortOrder);

      const response = await axios.get(`${API_URL}/api/tracks?${params.toString()}`);
      setTracks(response.data);
    } catch (error) {
      console.error('Failed to fetch tracks:', error);
      toast.error('Failed to load tracks');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, genreFilter, albumFilter, sortBy, sortOrder]);

  const fetchFilters = async () => {
    try {
      const [genresRes, albumsRes] = await Promise.all([
        axios.get(`${API_URL}/api/genres`),
        axios.get(`${API_URL}/api/albums`),
      ]);
      setGenres(genresRes.data.genres);
      setAlbums(albumsRes.data.albums);
    } catch (error) {
      console.error('Failed to fetch filters:', error);
    }
  };

  useEffect(() => {
    fetchTracks();
    fetchFilters();
  }, [fetchTracks]);

  const handleDelete = async () => {
    if (!deleteTrackId) return;

    try {
      await axios.delete(`${API_URL}/api/tracks/${deleteTrackId}`);
      toast.success('Track deleted successfully');
      fetchTracks();
    } catch (error) {
      toast.error('Failed to delete track');
    } finally {
      setDeleteTrackId(null);
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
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
      <div className="space-y-6 animate-fade-in" data-testid="catalog-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
              Catalog
            </h1>
            <p className="text-zinc-500 mt-1">{tracks.length} tracks in your vault</p>
          </div>
          <Link to="/upload">
            <Button
              data-testid="add-track-button"
              className="bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Track
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600" />
            <Input
              placeholder="Search tracks, artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="search-input"
              className="pl-11 h-11 bg-zinc-900/50 border-zinc-800 focus:border-[#E63946] rounded-sm"
            />
          </div>

          <div className="flex gap-3">
            <Select value={genreFilter} onValueChange={setGenreFilter}>
              <SelectTrigger className="w-[150px] h-11 bg-zinc-900/50 border-zinc-800 rounded-sm" data-testid="genre-filter">
                <Filter className="w-4 h-4 mr-2 text-zinc-500" />
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">All Genres</SelectItem>
                {genres.map((genre) => (
                  <SelectItem key={genre} value={genre} className="text-zinc-300 focus:bg-zinc-800 focus:text-white">
                    {genre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={albumFilter} onValueChange={setAlbumFilter}>
              <SelectTrigger className="w-[150px] h-11 bg-zinc-900/50 border-zinc-800 rounded-sm" data-testid="album-filter">
                <SelectValue placeholder="Album" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all" className="text-zinc-300 focus:bg-zinc-800 focus:text-white">All Albums</SelectItem>
                {albums.map((album) => (
                  <SelectItem key={album} value={album} className="text-zinc-300 focus:bg-zinc-800 focus:text-white">
                    {album}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex border border-zinc-800 rounded-sm overflow-hidden">
              <button
                onClick={() => setViewMode('table')}
                data-testid="view-table"
                className={`p-2.5 ${viewMode === 'table' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-white'}`}
              >
                <List className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                data-testid="view-grid"
                className={`p-2.5 ${viewMode === 'grid' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-white'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {tracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Music className="w-16 h-16 text-zinc-700 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
              No Tracks Found
            </h3>
            <p className="text-zinc-500 mb-6">
              {searchQuery || genreFilter || albumFilter
                ? 'Try adjusting your filters'
                : 'Start building your catalog by uploading your first track'}
            </p>
            <Link to="/upload">
              <Button
                className="bg-[#E63946] hover:bg-red-600 text-white rounded-sm"
                data-testid="empty-state-upload"
              >
                <Plus className="w-5 h-5 mr-2" />
                Upload Track
              </Button>
            </Link>
          </div>
        ) : viewMode === 'table' ? (
          <div className="bg-[#121212] border border-zinc-800 rounded-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b border-zinc-800">
                  <TableHead className="text-zinc-500 uppercase text-xs font-medium tracking-wider w-[300px]">
                    <button
                      onClick={() => toggleSort('title')}
                      className="flex items-center gap-1 hover:text-white"
                      data-testid="sort-title"
                    >
                      Track
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </TableHead>
                  <TableHead className="text-zinc-500 uppercase text-xs font-medium tracking-wider">Artist</TableHead>
                  <TableHead className="text-zinc-500 uppercase text-xs font-medium tracking-wider hidden md:table-cell">Genre</TableHead>
                  <TableHead className="text-zinc-500 uppercase text-xs font-medium tracking-wider hidden lg:table-cell">Album</TableHead>
                  <TableHead className="text-zinc-500 uppercase text-xs font-medium tracking-wider hidden lg:table-cell">
                    <button
                      onClick={() => toggleSort('created_at')}
                      className="flex items-center gap-1 hover:text-white"
                      data-testid="sort-date"
                    >
                      Date Added
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </TableHead>
                  <TableHead className="text-zinc-500 uppercase text-xs font-medium tracking-wider w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tracks.map((track, index) => (
                  <TableRow
                    key={track.id}
                    className="border-b border-zinc-800/50 hover:bg-zinc-900/30"
                    data-testid={`track-row-${index}`}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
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
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate">{track.title}</p>
                          {track.featured_artists && (
                            <p className="text-xs text-zinc-500 truncate">ft. {track.featured_artists}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-400">{track.artist_name}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {track.genre ? (
                        <span className="text-xs px-2 py-1 bg-zinc-800 text-zinc-400 rounded-sm">
                          {track.genre}
                        </span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-zinc-400 hidden lg:table-cell">
                      {track.album || <span className="text-zinc-600">—</span>}
                    </TableCell>
                    <TableCell className="text-zinc-500 text-sm hidden lg:table-cell">
                      {new Date(track.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`track-menu-${index}`}
                            className="h-8 w-8 p-0 text-zinc-500 hover:text-white hover:bg-zinc-800"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                          <DropdownMenuItem
                            onClick={() => navigate(`/catalog/${track.id}`)}
                            className="text-zinc-300 focus:bg-zinc-800 focus:text-white cursor-pointer"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate(`/catalog/${track.id}/edit`)}
                            className="text-zinc-300 focus:bg-zinc-800 focus:text-white cursor-pointer"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setDeleteTrackId(track.id)}
                            className="text-red-400 focus:bg-zinc-800 focus:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {tracks.map((track, index) => (
              <div
                key={track.id}
                className="bg-[#121212] border border-zinc-800 rounded-sm overflow-hidden group hover:border-zinc-700 transition-colors"
                data-testid={`track-card-${index}`}
              >
                <div className="aspect-square bg-zinc-900 relative">
                  {track.artwork_file ? (
                    <img
                      src={`${API_URL}/api/files/artwork/${track.artwork_file}`}
                      alt={track.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Music className="w-16 h-16 text-zinc-700" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => navigate(`/catalog/${track.id}`)}
                      className="bg-white text-black hover:bg-zinc-200 rounded-sm"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => navigate(`/catalog/${track.id}/edit`)}
                      className="bg-[#E63946] hover:bg-red-600 rounded-sm"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-white truncate">{track.title}</h3>
                  <p className="text-sm text-zinc-500 truncate">{track.artist_name}</p>
                  {track.genre && (
                    <span className="inline-block mt-2 text-xs px-2 py-1 bg-zinc-800 text-zinc-400 rounded-sm">
                      {track.genre}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTrackId} onOpenChange={() => setDeleteTrackId(null)}>
        <AlertDialogContent className="bg-zinc-900 border-zinc-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Track?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              This action cannot be undone. This will permanently delete the track and all associated files from your catalog.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-zinc-800 text-white border-zinc-700 hover:bg-zinc-700" data-testid="cancel-delete">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
              data-testid="confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
