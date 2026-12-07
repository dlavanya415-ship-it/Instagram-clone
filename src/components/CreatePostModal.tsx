import { useRef, useState } from 'react';
import { ImagePlus, Link2, MapPin, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { SAMPLE_PHOTO_LIBRARY } from '../data/seedData';
import { compressImageFile, isSafeMediaUrl } from '../lib/imageUtils';
import type { CreatorProfile } from '../types/instagram';
import { ResilientImage } from './ResilientImage';

interface CreatePostModalProps {
  currentUserProfile: CreatorProfile | null;
  onClose: () => void;
  onSubmit: (payload: {
    mediaUrls: string[];
    caption: string;
    location: string;
  }) => Promise<void>;
  onSignIn: () => void;
}

export function CreatePostModal({
  currentUserProfile,
  onClose,
  onSubmit,
  onSignIn,
}: CreatePostModalProps) {
  const [mediaUrls, setMediaUrls] = useState<string[]>([SAMPLE_PHOTO_LIBRARY[0].url]);
  const [urlInput, setUrlInput] = useState('');
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState(SAMPLE_PHOTO_LIBRARY[0].location);
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'samples'>('upload');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      setMediaUrls((prev) =>
        prev.length >= 4 ? [...prev.slice(0, 3), compressed] : [...prev, compressed],
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    setError(null);
    const trimmed = urlInput.trim();
    if (!isSafeMediaUrl(trimmed)) {
      setError('Please enter a valid http:// or https:// image URL.');
      return;
    }
    if (mediaUrls.length >= 4) {
      setError('Carousel posts support up to 4 images.');
      return;
    }
    setMediaUrls((prev) => [...prev, trimmed]);
    setUrlInput('');
  };

  const handlePickSample = (url: string, sampleLocation: string) => {
    setError(null);
    setMediaUrls((prev) => {
      if (prev.includes(url)) return prev;
      if (prev.length >= 4) return [...prev.slice(1), url];
      return [...prev, url];
    });
    if (!location.trim()) setLocation(sampleLocation);
  };

  const handleRemoveSlide = (index: number) => {
    setMediaUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mediaUrls.length === 0) {
      setError('Please add at least one photo before sharing.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        mediaUrls,
        caption,
        location,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create new post"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Create new post
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close create post modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-5">
          {!currentUserProfile && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-3.5">
              <p className="text-xs text-blue-900 dark:text-blue-200 leading-relaxed">
                Sign in with Google to save posts permanently to your profile, or publish a session preview now.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {/* Active Slide Previews */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Selected media ({mediaUrls.length}/4)
              </span>
              {mediaUrls.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMediaUrls([])}
                  className="text-xs text-zinc-500 hover:text-rose-600"
                >
                  Clear all
                </button>
              )}
            </div>

            {mediaUrls.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {mediaUrls.map((url, idx) => (
                  <div
                    key={`${idx}-${url.slice(0, 24)}`}
                    className="relative aspect-square rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 group"
                  >
                    <ResilientImage src={url} alt={`Slide ${idx + 1}`} />
                    <button
                      type="button"
                      onClick={() => handleRemoveSlide(idx)}
                      aria-label={`Remove slide ${idx + 1}`}
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center opacity-90 hover:bg-rose-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="aspect-[16/7] rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 flex flex-col items-center justify-center text-zinc-500 dark:text-zinc-400 gap-1.5 p-4 text-center">
                <ImagePlus className="w-7 h-7 opacity-70" />
                <p className="text-xs">Upload a photo, paste an image URL, or pick from samples below.</p>
              </div>
            )}
          </div>

          {/* Source Switcher Tabs */}
          <div className="space-y-3">
            <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'upload'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('url')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'url'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Image URL</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('samples')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activeTab === 'samples'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sample Photos</span>
              </button>
            </div>

            {activeTab === 'upload' && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-lg bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {uploading ? 'Optimizing image...' : 'Choose image file'}
                </button>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  JPEG, PNG, or WebP up to 5 MB. Automatically resized for fast feed loading.
                </p>
              </div>
            )}

            {activeTab === 'url' && (
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="flex-1 h-10 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm text-zinc-950 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={handleAddUrl}
                  className="h-10 px-4 rounded-xl bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold flex items-center gap-1.5 hover:opacity-90 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            )}

            {activeTab === 'samples' && (
              <div className="grid grid-cols-5 gap-2">
                {SAMPLE_PHOTO_LIBRARY.map((sample) => {
                  const selected = mediaUrls.includes(sample.url);
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handlePickSample(sample.url, sample.location)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        selected
                          ? 'border-blue-600 ring-2 ring-blue-600/30'
                          : 'border-transparent hover:opacity-90'
                      }`}
                      title={sample.label}
                    >
                      <ResilientImage src={sample.url} alt={sample.label} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Caption & Location */}
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="create-caption"
                  className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  Caption
                </label>
                <span className="text-[11px] text-zinc-400 tabular-nums">
                  {caption.length}/2200
                </span>
              </div>
              <textarea
                id="create-caption"
                rows={3}
                maxLength={2200}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
              />
            </div>

            <div>
              <label
                htmlFor="create-location"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="create-location"
                  type="text"
                  maxLength={100}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Add location (optional)"
                  className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || mediaUrls.length === 0}
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Sharing...' : 'Share post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
