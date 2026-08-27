import { useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import documentApi from "../../api/documentApi";
import { FaCloudUploadAlt, FaFilePdf, FaFileImage, FaTrash, FaDownload, FaSpinner, FaStar } from "react-icons/fa";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function DocumentsTab({ tripId, isOrganizer, myUserId }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, [tripId]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await documentApi.getTripDocuments(tripId);
      setDocuments(response.data);
    } catch (error) {
      console.error("Failed to fetch documents", error);
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    
    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File is too large. Maximum size is 10MB");
      return;
    }

    try {
      setUploading(true);
      const toastId = toast.loading("Uploading securely to cloud...");
      
      const response = await documentApi.uploadDocument(tripId, file);
      
      setDocuments((prev) => [response.data, ...prev]);
      toast.success("Uploaded successfully!", { id: toastId });
    } catch (error) {
      console.error("Upload failed", error);
      toast.dismiss();
      toast.error(error.response?.data?.message || "Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const handleDelete = async (docId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) return;

    try {
      await documentApi.deleteDocument(tripId, docId);
      setDocuments((prev) => prev.filter(d => d.id !== docId));
      toast.success("File deleted");
    } catch (error) {
      toast.error("Failed to delete file");
    }
  };

  const handleToggleMemory = async (docId) => {
    try {
      const response = await documentApi.toggleMemory(tripId, docId);
      setDocuments((prev) => prev.map(d => d.id === docId ? response.data : d));
      if (response.data.memory) {
        toast.success("Added to Global Memories!");
      } else {
        toast.success("Removed from Global Memories");
      }
    } catch (error) {
      toast.error("Failed to update memory status");
    }
  };

  // Split into photos and documents
  const photos = documents.filter(d => d.fileType?.startsWith('image/'));
  const files = documents.filter(d => !d.fileType?.startsWith('image/'));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Upload Zone */}
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}
          ${uploading ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        {uploading ? (
          <div className="flex flex-col items-center text-blue-600">
            <FaSpinner className="text-4xl animate-spin mb-4" />
            <p className="font-medium">Uploading to secure cloud...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-slate-500">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
              <FaCloudUploadAlt className="text-3xl" />
            </div>
            <p className="text-lg font-medium text-slate-700 mb-1">
              {isDragActive ? "Drop file here!" : "Drag & Drop or Click to Upload"}
            </p>
            <p className="text-sm">Supports Images (JPG, PNG) and PDFs up to 10MB</p>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><FaSpinner className="animate-spin text-3xl text-blue-500"/></div>
      ) : (
        <>
          {/* Photo Gallery */}
          {photos.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FaFileImage className="text-blue-500" /> Trip Gallery
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map(photo => (
                  <div key={photo.id} className="group relative aspect-square rounded-xl overflow-hidden bg-slate-100 shadow-sm border border-slate-200">
                    <img 
                      src={photo.fileUrl} 
                      alt={photo.fileName}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
                    />
                    
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                      <p className="text-white text-xs truncate mb-1">{photo.fileName}</p>
                      <p className="text-white/70 text-[10px]">By {photo.uploaderName}</p>
                      
                      <div className="absolute top-2 right-2 flex gap-2">
                        {(isOrganizer || photo.uploaderEmail === myUserId) && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleToggleMemory(photo.id); }}
                            className={`p-2 rounded-full backdrop-blur-sm transition-colors ${
                              photo.memory ? 'bg-yellow-500 text-white' : 'bg-white/20 hover:bg-white text-white hover:text-yellow-500'
                            }`}
                            title={photo.memory ? "Remove from Global Memories" : "Add to Global Memories"}
                          >
                            <FaStar className="text-xs" />
                          </button>
                        )}
                        <a 
                          href={photo.fileUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="bg-white/20 hover:bg-white text-white hover:text-blue-600 p-2 rounded-full backdrop-blur-sm transition-colors"
                          onClick={e => e.stopPropagation()}
                        >
                          <FaDownload className="text-xs" />
                        </a>
                        {(isOrganizer || photo.uploaderEmail === myUserId) && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDelete(photo.id); }}
                            className="bg-red-500/80 hover:bg-red-600 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Document List */}
          {files.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4 mt-8 flex items-center gap-2">
                <FaFilePdf className="text-red-500" /> Tickets & Documents
              </h3>
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-100">
                {files.map(file => (
                  <div key={file.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                        <FaFilePdf className="text-xl" />
                      </div>
                      <div className="truncate">
                        <p className="font-medium text-slate-800 truncate">{file.fileName}</p>
                        <p className="text-xs text-slate-500">
                          Uploaded by {file.uploaderName} on {format(new Date(file.uploadedAt), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <a 
                        href={file.fileUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Download/View"
                      >
                        <FaDownload />
                      </a>
                      {(isOrganizer || file.uploaderEmail === myUserId) && (
                        <button 
                          onClick={() => handleDelete(file.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {documents.length === 0 && !loading && (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200 border-dashed">
              <FaFileImage className="text-5xl text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-lg">No documents or photos yet.</p>
              <p className="text-slate-400 text-sm">Upload tickets or share memories above!</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
