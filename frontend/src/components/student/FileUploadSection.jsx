import React, { useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Alert,
  Typography,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  CheckCircle as ApproveIcon,
  Schedule as PendingIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import ApiService from '../../services/ApiService';

/**
 * FileUploadSection Component
 * Allows students to upload resume and other documents
 * Shows verification status and upload history
 */
const FileUploadSection = ({ studentId }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [openPreview, setOpenPreview] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  // Fetch student's files
  const {
    data: filesData,
    isLoading: filesLoading,
    error: filesError,
  } = useQuery({
    queryKey: ['student-files', studentId],
    queryFn: () => ApiService.get(`/verification/students/${studentId}/files`),
    select: (response) => response || [],
  });

  // Fetch student's current verification status
  const {
    data: statusData,
    isLoading: statusLoading,
  } = useQuery({
    queryKey: ['student-verification-status', studentId],
    queryFn: () => ApiService.get(`/verification/students/${studentId}/status`),
    select: (response) => response,
  });

  // Upload file mutation
  const uploadMutation = useMutation({
    mutationFn: (file) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'RESUME');

      return ApiService.post('/files/upload', formData, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded / progressEvent.total) * 100
          );
          setUploadProgress(progress);
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-files'] });
      queryClient.invalidateQueries({ queryKey: ['student-verification-status'] });
      setSelectedFile(null);
      setUploadProgress(0);
    },
    onError: (error) => {
      console.error('Upload error:', error);
    },
  });

  // Delete file mutation
  const deleteMutation = useMutation({
    mutationFn: (fileId) => ApiService.delete(`/files/${fileId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-files'] });
      queryClient.invalidateQueries({ queryKey: ['student-verification-status'] });
    },
  });

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      validateAndSelectFile(file);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSelectFile(files[0]);
    }
  };

  const validateAndSelectFile = (file) => {
    // Check file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('File size exceeds 10MB limit');
      return;
    }

    // Check file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only PDF, DOC, and DOCX files are allowed');
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const handleDeleteFile = (fileId) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      deleteMutation.mutate(fileId);
    }
  };

  const downloadFile = (file) => {
    ApiService
      .get(`/files/${file.id}/download`, { responseType: 'blob' })
      .then((response) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', file.originalFileName);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      })
      .catch((error) => {
        console.error('Error downloading file:', error);
      });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getStatusColor = (verified) => {
    return verified ? 'success' : 'warning';
  };

  const getStatusIcon = (verified) => {
    return verified ? <ApproveIcon /> : <PendingIcon />;
  };

  if (statusLoading) {
    return <CircularProgress />;
  }

  return (
    <Box sx={{ mt: 4 }}>
      {/* Verification Status Card */}
      <Card sx={{ mb: 3 }}>
        <CardHeader title="Verification Status" />
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box>
              <Typography variant="body2" color="textSecondary">
                Current Status
              </Typography>
              <Chip
                icon={getStatusIcon(
                  statusData?.verificationStatus === 'VERIFIED'
                )}
                label={statusData?.verificationStatus || 'PENDING'}
                color={getStatusColor(
                  statusData?.verificationStatus === 'VERIFIED'
                )}
                size="small"
                sx={{ mt: 1 }}
              />
            </Box>
            {statusData?.verificationStatus === 'PENDING' && (
              <Alert severity="info" sx={{ flex: 1 }}>
                Upload your documents to complete verification. Moderators will review
                and approve your files.
              </Alert>
            )}
            {statusData?.verificationStatus === 'VERIFIED' && (
              <Alert severity="success" sx={{ flex: 1 }}>
                ✓ Your documents have been verified. You can now apply for jobs!
              </Alert>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Upload Section */}
      <Card sx={{ mb: 3 }}>
        <CardHeader title="Upload Documents" />
        <CardContent>
          {/* Drag and Drop Area */}
          <Box
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            sx={{
              border: '2px dashed',
              borderColor: dragActive ? '#1976d2' : '#ccc',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              backgroundColor: dragActive ? '#f5f5f5' : '#fafafa',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              mb: 2,
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <UploadIcon sx={{ fontSize: 48, color: '#1976d2', mb: 1 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              Drag and drop your resume here
            </Typography>
            <Typography variant="body2" color="textSecondary">
              or click to select a file
            </Typography>
            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Supported formats: PDF, DOC, DOCX (Max 10MB)
            </Typography>
          </Box>

          {/* Selected File */}
          {selectedFile && (
            <Box sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Box>
                  <Typography variant="body1">
                    <strong>{selectedFile.name}</strong>
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {formatFileSize(selectedFile.size)}
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setSelectedFile(null)}
                  disabled={uploadMutation.isPending}
                >
                  Clear
                </Button>
              </Box>
              {uploadMutation.isPending && (
                <Box sx={{ mt: 1 }}>
                  <LinearProgress variant="determinate" value={uploadProgress} />
                  <Typography variant="caption" sx={{ mt: 0.5, display: 'block' }}>
                    {uploadProgress}% uploaded
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* Upload Button */}
          {selectedFile && !uploadMutation.isPending && (
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={handleUpload}
              disabled={uploadMutation.isPending}
            >
              Upload Resume
            </Button>
          )}

          {uploadMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Upload failed. Please try again.
            </Alert>
          )}

          {uploadMutation.isSuccess && (
            <Alert severity="success" sx={{ mt: 2 }}>
              File uploaded successfully! A moderator will review it shortly.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Files List */}
      {filesData && filesData.length > 0 && (
        <Card>
          <CardHeader
            title="Your Documents"
            subheader={`${filesData.length} file(s) uploaded`}
          />
          <CardContent>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell><strong>File Name</strong></TableCell>
                    <TableCell><strong>Category</strong></TableCell>
                    <TableCell><strong>Size</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Uploaded</strong></TableCell>
                    <TableCell><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filesData.map((file) => (
                    <TableRow key={file.id} hover>
                      <TableCell>{file.originalFileName}</TableCell>
                      <TableCell>
                        <Chip
                          label={file.fileCategory}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{formatFileSize(file.fileSize)}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(file.isVerified)}
                          label={file.isVerified ? 'Verified' : 'Pending Review'}
                          color={getStatusColor(file.isVerified)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(file.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Tooltip title="Download">
                            <IconButton
                              size="small"
                              onClick={() => downloadFile(file)}
                            >
                              <DownloadIcon />
                            </IconButton>
                          </Tooltip>
                          {!file.isVerified && (
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteFile(file.id)}
                                disabled={deleteMutation.isPending}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {filesData && filesData.length === 0 && !selectedFile && (
        <Alert severity="info">
          No documents uploaded yet. Upload your resume to get started!
        </Alert>
      )}
    </Box>
  );
};

export default FileUploadSection;
