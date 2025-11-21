import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen,
  Download,
  Search,
  Filter,
  FileText,
  Video,
  Image,
  Folder,
  Calendar,
  User,
  Star,
  Eye
} from 'lucide-react';
import { resourcesAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const StudentResources = () => {
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [view, setView] = useState('grid');

  const subjects = [
    { id: 'all', name: 'All Subjects' },
    { id: 'math', name: 'Mathematics' },
    { id: 'physics', name: 'Physics' },
    { id: 'cs', name: 'Computer Science' },
    { id: 'english', name: 'English' }
  ];

  const resourceTypes = [
    { id: 'all', name: 'All Types', icon: Folder },
    { id: 'lecture_note', name: 'Lecture Notes', icon: FileText },
    { id: 'assignment', name: 'Assignments', icon: FileText },
    { id: 'slide', name: 'Slides', icon: FileText },
    { id: 'video', name: 'Videos', icon: Video },
    { id: 'book', name: 'Books', icon: BookOpen },
    { id: 'other', name: 'Other', icon: FileText }
  ];

  useEffect(() => {
    loadResources();
  }, []);

  useEffect(() => {
    filterResources();
  }, [resources, searchTerm, typeFilter, subjectFilter]);

  const loadResources = async () => {
    try {
      setLoading(true);
      const response = await resourcesAPI.getStudentResources();
      
      if (response.data.success) {
        setResources(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterResources = () => {
    let filtered = resources;

    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.uploadedBy.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(resource => resource.resourceType === typeFilter);
    }

    if (subjectFilter !== 'all') {
      filtered = filtered.filter(resource => resource.subject?._id === subjectFilter);
    }

    setFilteredResources(filtered);
  };

  const handleDownload = async (resource) => {
    try {
      if (resource.fileUrl) {
        // Create a temporary link to download the file
        const link = document.createElement('a');
        link.href = resource.fileUrl;
        link.download = resource.fileName || 'resource';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Error downloading resource:', error);
    }
  };

  const getFileIcon = (fileType) => {
    const extension = fileType?.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf': return '📄';
      case 'doc':
      case 'docx': return '📝';
      case 'ppt':
      case 'pptx': return '📊';
      case 'mp4':
      case 'avi':
      case 'mov': return '🎬';
      case 'jpg':
      case 'jpeg':
      case 'png': return '🖼️';
      default: return '📎';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'lecture_note': return 'bg-blue-100 text-blue-800';
      case 'assignment': return 'bg-green-100 text-green-800';
      case 'slide': return 'bg-purple-100 text-purple-800';
      case 'video': return 'bg-red-100 text-red-800';
      case 'book': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeName = (type) => {
    const typeMap = resourceTypes.find(t => t.id === type);
    return typeMap ? typeMap.name : 'Other';
  };

  const getFileSize = (sizeInBytes) => {
    if (!sizeInBytes) return 'Unknown';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(sizeInBytes) / Math.log(1024));
    return Math.round(sizeInBytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Learning Resources</h1>
          <p className="text-gray-600 mt-2">Access study materials and resources shared by your teachers</p>
        </div>
        <div className="flex items-center gap-x-2 text-sm text-gray-500">
          <BookOpen className="h-4 w-4" />
          <span>{resources.length} resources available</span>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col lg:flex-row gap-4"
      >
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search resources..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          {subjects.map(subject => (
            <option key={subject.id} value={subject.id}>{subject.name}</option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          {resourceTypes.map(type => (
            <option key={type.id} value={type.id}>{type.name}</option>
          ))}
        </select>

        <div className="flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`p-3 border rounded-lg transition-all duration-200 ${
              view === 'grid' 
                ? 'bg-primary-600 text-white border-primary-600' 
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            Grid
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-3 border rounded-lg transition-all duration-200 ${
              view === 'list' 
                ? 'bg-primary-600 text-white border-primary-600' 
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            List
          </button>
        </div>
      </motion.div>

      {/* Resources Display */}
      {view === 'grid' ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredResources.map((resource, index) => (
            <motion.div
              key={resource._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <Card className="hover:shadow-lg transition-all duration-300 overflow-hidden group">
                <CardContent className="p-0">
                  {/* Header */}
                  <div className="p-4 bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-200">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-x-3">
                        <div className="text-2xl">
                          {getFileIcon(resource.fileName)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 truncate">
                            {resource.title}
                          </h3>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4 space-y-3">
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {resource.description}
                    </p>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Subject</span>
                        <span className="font-medium text-gray-900">
                          {resource.subject?.name || 'General'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Teacher</span>
                        <span className="font-medium text-gray-900 flex items-center gap-x-1">
                          <User className="h-3 w-3" />
                          {resource.uploadedBy?.name || 'Unknown'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Type</span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(resource.resourceType)}`}>
                          {getTypeName(resource.resourceType)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">File Size</span>
                        <span className="font-medium text-gray-900">
                          {getFileSize(resource.fileSize)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Uploaded</span>
                        <span className="font-medium text-gray-900 flex items-center gap-x-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(resource.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-3 bg-gray-50 border-t border-gray-200 flex justify-between">
                    <button className="flex items-center gap-x-1 px-2 py-1 text-xs text-blue-600 hover:text-blue-800 hover:bg-white rounded transition-colors">
                      <Eye className="h-3 w-3" />
                      Preview
                    </button>
                    <button 
                      className="flex items-center gap-x-1 px-2 py-1 text-xs text-green-600 hover:text-green-800 hover:bg-white rounded transition-colors"
                      onClick={() => handleDownload(resource)}
                    >
                      <Download className="h-3 w-3" />
                      Download
                    </button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-0">
              <div className="space-y-4 p-6">
                {filteredResources.map((resource, index) => (
                  <motion.div
                    key={resource._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 group"
                  >
                    <div className="flex items-center gap-x-4 flex-1">
                      <div className="text-2xl">
                        {getFileIcon(resource.fileName)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900">{resource.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
                        <div className="flex items-center gap-x-4 text-xs text-gray-500">
                          <span className={`px-2 py-1 font-medium rounded-full ${getTypeColor(resource.resourceType)}`}>
                            {getTypeName(resource.resourceType)}
                          </span>
                          <span>{resource.subject?.name || 'General'}</span>
                          <span className="flex items-center gap-x-1">
                            <User className="h-3 w-3" />
                            {resource.uploadedBy?.name || 'Unknown'}
                          </span>
                          <span>{getFileSize(resource.fileSize)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-x-3">
                      <div className="text-right text-sm">
                        <div className="font-medium text-gray-900">
                          {new Date(resource.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex gap-x-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          onClick={() => handleDownload(resource)}
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Empty State */}
      {filteredResources.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
          <p className="text-gray-500">
            {searchTerm || typeFilter !== 'all' || subjectFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'No resources available for your subjects yet'
            }
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default StudentResources;