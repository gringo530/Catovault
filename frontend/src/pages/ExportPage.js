import { useState } from 'react';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import {
  Download,
  FileText,
  FolderArchive,
  Loader2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function ExportPage() {
  const [exportingCSV, setExportingCSV] = useState(false);
  const [exportingZIP, setExportingZIP] = useState(false);
  const [csvSuccess, setCsvSuccess] = useState(false);
  const [zipSuccess, setZipSuccess] = useState(false);

  const handleExportCSV = async () => {
    setExportingCSV(true);
    setCsvSuccess(false);

    try {
      const response = await axios.get(`${API_URL}/api/export/csv`, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `catalog_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setCsvSuccess(true);
      toast.success('CSV exported successfully');
    } catch (error) {
      console.error('Failed to export CSV:', error);
      toast.error('Failed to export CSV');
    } finally {
      setExportingCSV(false);
    }
  };

  const handleExportZIP = async () => {
    setExportingZIP(true);
    setZipSuccess(false);

    try {
      const response = await axios.get(`${API_URL}/api/export/zip`, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `catalog_export_${new Date().toISOString().split('T')[0]}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setZipSuccess(true);
      toast.success('Full catalog exported successfully');
    } catch (error) {
      console.error('Failed to export ZIP:', error);
      toast.error('Failed to export catalog');
    } finally {
      setExportingZIP(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in" data-testid="export-page">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-tight" style={{ fontFamily: 'Oswald, sans-serif' }}>
            Export Catalog
          </h1>
          <p className="text-zinc-500 mt-1">Download your catalog data and files</p>
        </div>

        {/* Export Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CSV Export */}
          <Card className="bg-[#121212] border-zinc-800 rounded-sm hover:border-zinc-700 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-sm flex items-center justify-center">
                  <FileText className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold" style={{ fontFamily: 'Oswald, sans-serif' }}>
                    Metadata CSV
                  </CardTitle>
                  <CardDescription className="text-zinc-500">
                    Export track metadata only
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-zinc-400 space-y-2">
                  <p>Includes:</p>
                  <ul className="list-disc list-inside space-y-1 text-zinc-500">
                    <li>Track titles and artists</li>
                    <li>Release dates and genres</li>
                    <li>ISRC codes and credits</li>
                    <li>All metadata fields</li>
                  </ul>
                </div>

                <Button
                  onClick={handleExportCSV}
                  disabled={exportingCSV}
                  data-testid="export-csv-button"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider rounded-sm"
                >
                  {exportingCSV ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Exporting...
                    </span>
                  ) : csvSuccess ? (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Downloaded
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      Download CSV
                    </span>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Full Export */}
          <Card className="bg-[#121212] border-zinc-800 rounded-sm hover:border-zinc-700 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#E63946]/10 rounded-sm flex items-center justify-center">
                  <FolderArchive className="w-6 h-6 text-[#E63946]" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold" style={{ fontFamily: 'Oswald, sans-serif' }}>
                    Full Catalog
                  </CardTitle>
                  <CardDescription className="text-zinc-500">
                    Export everything as ZIP
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-zinc-400 space-y-2">
                  <p>Includes:</p>
                  <ul className="list-disc list-inside space-y-1 text-zinc-500">
                    <li>All metadata (CSV)</li>
                    <li>Audio files (WAV/MP3)</li>
                    <li>Artwork files (JPG/PNG)</li>
                    <li>Organized folder structure</li>
                  </ul>
                </div>

                <Button
                  onClick={handleExportZIP}
                  disabled={exportingZIP}
                  data-testid="export-zip-button"
                  className="w-full bg-[#E63946] hover:bg-red-600 text-white font-bold uppercase tracking-wider rounded-sm"
                >
                  {exportingZIP ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Preparing Download...
                    </span>
                  ) : zipSuccess ? (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      Downloaded
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      Download ZIP
                    </span>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Note */}
        <Card className="bg-zinc-900/50 border-zinc-800 rounded-sm">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-zinc-300 font-medium">About Exports</p>
                <p className="text-sm text-zinc-500">
                  Your exported files are generated in real-time from your current catalog. 
                  Large catalogs with many audio files may take longer to process. 
                  The ZIP export includes all files organized in folders for easy backup.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
