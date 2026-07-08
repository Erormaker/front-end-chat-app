import { useState } from 'react';
import { motion } from 'framer-motion';
import { IoCloudUploadOutline, IoCloseOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const UploadVideoPage = () => {
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 500 * 1024 * 1024) {
      toast.error('Video size must be less than 500MB');
      return;
    }
    setVideoFile(file);
  };

  const handleThumbnailSelect = (e) => {
    const file = e.target.files[0];
    setThumbnailFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!videoFile || !title) {
      toast.error('Video file and title are required');
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading('Uploading video... This may take a while.');

    try {
      const formData = new FormData();
      formData.append('video', videoFile);
      formData.append('title', title);
      if (description) formData.append('description', description);
      if (category) formData.append('category', category);
      if (hashtags) formData.append('hashtags', hashtags);
      if (thumbnailFile) formData.append('thumbnail', thumbnailFile);

      const response = await api.post('/videos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Video uploaded successfully!', { id: toastId });
      navigate('/videos');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload video', { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
      <h1 className="text-2xl font-bold">Upload Video</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Video Upload Area */}
        <div className="border-2 border-dashed border-base-300 rounded-2xl p-6 md:p-12 text-center transition-all hover:border-primary cursor-pointer relative">
          <input
            type="file"
            accept="video/mp4,video/quicktime,video/webm"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleVideoSelect}
            disabled={isUploading}
          />
          {videoFile ? (
            <div className="flex flex-col items-center">
              <div className="bg-primary/20 text-primary p-4 rounded-full mb-2">
                <IoCloudUploadOutline className="text-4xl" />
              </div>
              <p className="font-semibold text-lg">{videoFile.name}</p>
              <p className="text-sm opacity-70">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <IoCloudUploadOutline className="text-5xl text-base-content/30 mx-auto mb-4" />
              <p className="font-medium text-base-content/70 mb-2">Click or drag video here</p>
              <p className="text-sm text-base-content/40 mb-4">MP4, MOV, WebM up to 500MB</p>
              <div className="btn btn-primary btn-sm rounded-lg pointer-events-none">Select File</div>
            </motion.div>
          )}
        </div>

        {/* Thumbnail Upload (Optional) */}
        <div className="form-control w-full">
          <label className="label"><span className="label-text font-medium">Thumbnail (Optional)</span></label>
          <input type="file" accept="image/*" onChange={handleThumbnailSelect} className="file-input file-input-bordered w-full bg-base-200" disabled={isUploading} />
        </div>

        {/* Title & Details */}
        <div className="space-y-4">
          <div className="form-control w-full">
            <label className="label"><span className="label-text font-medium">Title *</span></label>
            <input type="text" placeholder="Enter video title" className="input input-bordered w-full bg-base-200" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={isUploading} />
          </div>

          <div className="form-control w-full">
            <label className="label"><span className="label-text font-medium">Description</span></label>
            <textarea className="textarea textarea-bordered h-24 bg-base-200" placeholder="Tell viewers about your video" value={description} onChange={(e) => setDescription(e.target.value)} disabled={isUploading}></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-control w-full">
              <label className="label"><span className="label-text font-medium">Category</span></label>
              <select className="select select-bordered bg-base-200" value={category} onChange={(e) => setCategory(e.target.value)} disabled={isUploading}>
                <option value="">Select a category</option>
                <option value="entertainment">Entertainment</option>
                <option value="education">Education</option>
                <option value="gaming">Gaming</option>
                <option value="music">Music</option>
                <option value="tech">Technology</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-control w-full">
              <label className="label"><span className="label-text font-medium">Hashtags</span></label>
              <input type="text" placeholder="#trending #funny" className="input input-bordered w-full bg-base-200" value={hashtags} onChange={(e) => setHashtags(e.target.value)} disabled={isUploading} />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-full shadow-lg hover:shadow-primary/30 transition-all" disabled={isUploading}>
          {isUploading ? (
            <><span className="loading loading-spinner loading-sm"></span> Uploading...</>
          ) : (
            'Publish Video'
          )}
        </button>
      </form>
    </div>
  );
};

export default UploadVideoPage;
