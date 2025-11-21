import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload,
  Folder,
  FileText,
  Download,
  MoreVertical,
  Edit,
  Trash2,
  Share2,
  Eye,
  Search,
  Filter,
  Plus
} from 'lucide-react';
import { sectionsAPI, resourcesAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const TeacherResources = () => {
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [sections, setSections] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [view, setView] = useState('grid');

  const resourceTypes = [
    { id: 'all', name: 'All Resources', icon: Folder },
    { id: 'lecture_note', name: 'Lecture Notes', icon: FileText },
    { id: 'assignment', name: 'Assignments', icon: FileText },
    { id: 'slide', name: 'Slides', icon: FileText },
    { id: 'book', name: 'Books', icon: FileText },
    { id: 'other', name: 'Other', icon: FileText }
  ];

  useEffect(() => {
    fetchTeacherSections();
  }, []);

  useEffect(() => {
    if (selectedSection) {
      loadResources();
    }
  }, [selectedSection, selectedType]);

  const fetchTeacherSections = async () => {
    try {
      setSectionsLoading(true);
      const response = await sectionsAPI.getTeacherSections();
      if (response.data.success) {
        setSections(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching teacher sections:', error);
    } finally {
      setSectionsLoading(false);
    }
  };

  const loadResources = async () => {
    setLoading(true);
    try {
      const response = await resourcesAPI.getTeacherResources({
        section: selectedSection,
        resourceType: selectedType !== 'all' ? selectedType : undefined
      });
      
      if (response.data.success) {
        setResources(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (formData) => {
    try {
      await resourcesAPI.uploadResource(formData);
      loadResources(); // Refresh the list
    } catch (error) {
      console.error('Error uploading resource:', error);
    }
  };

  const handleDelete = async (resourceId) => {
    try {
      await resourcesAPI.deleteResource(resourceId);
      loadResources(); // Refresh the list
    } catch (error) {
      console.error('Error deleting resource:', error);
    }
  };

  const getFileIcon = (fileName) => {
    const extension = fileName?.split('.').pop()?.toLowerCase();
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

  if (sectionsLoading) {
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
          <h1 className="text-3xl font-bold text-gray-900">Teaching Resources</h1>
          <p className="text-gray-600 mt-2">Manage and share educational materials with students</p>
        </div>
        <Button className="flex items-center gap-x-2">
          <Upload className="h-4 w-4" />
          Upload Resource
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col lg:flex-row gap-4"
      >
        <div className="flex-1">
          <Input
            placeholder="Search resources..."
            className="pl-10"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        </div>
        
        <select
          value={selectedSection}
          onChange={(e) => setSelectedSection(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          <option value="">All Sections</option>
          {sections.map(section => (
            <option key={section._id} value={section._id}>
              {section.name} - {section.subject?.name}
            </option>
          ))}
        </select>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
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

      {/* Resources Grid/List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : view === 'grid' ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {resources.map((resource, index) => (
              <motion.div
                key={resource._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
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
                            <p className="text-sm text-gray-600 truncate">
                              {resource.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Type</span>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(resource.resourceType)}`}>
                          {getTypeName(resource.resourceType)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Section</span>
                        <span className="text-sm font-medium text-gray-900">
                          {resource.section?.name || 'Unknown'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">File Size</span>
                        <span className="text-sm font-medium text-gray-900">
                          {getFileSize(resource.fileSize)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Uploaded</span>
                        <span className="text-sm font-medium text-gray-900">
                          {new Date(resource.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-3 bg-gray-50 border-t border-gray-200 flex justify-between">
                      <button className="flex items-center gap-x-1 px-2 py-1 text-xs text-blue-600 hover:text-blue-800 hover:bg-white rounded transition-colors">
                        <Eye className="h-3 w-3" />
                        View
                      </button>
                      <button className="flex items-center gap-x-1 px-2 py-1 text-xs text-green-600 hover:text-green-800 hover:bg-white rounded transition-colors">
                        <Download className="h-3 w-3" />
                        Download
                      </button>
                      <button className="flex items-center gap-x-1 px-2 py-1 text-xs text-purple-600 hover:text-purple-800 hover:bg-white rounded transition-colors">
                        <Share2 className="h-3 w-3" />
                        Share
                      </button>
                      <button 
                        className="flex items-center gap-x-1 px-2 py-1 text-xs text-red-600 hover:text-red-800 hover:bg-white rounded transition-colors"
                        onClick={() => handleDelete(resource._id)}
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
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
                {resources.map((resource, index) => (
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
                        <p className="text-sm text-gray-600 mt-1">{resource.description}</p>
                        <div className="flex items-center gap-x-4 mt-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(resource.resourceType)}`}>
                            {getTypeName(resource.resourceType)}
                          </span>
                          <span className="text-xs text-gray-500">
                            {resource.section?.name || 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {getFileSize(resource.fileSize)}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(resource.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-x-4">
                      <div className="flex gap-x-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                          <Download className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                          <Share2 className="h-4 w-4" />
                        </button>
                        <button 
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          onClick={() => handleDelete(resource._id)}
                        >
                          <Trash2 className="h-4 w-4" />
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
      {resources.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <Folder className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
          <p className="text-gray-500">
            {selectedSection !== '' || selectedType !== 'all' 
              ? 'Try adjusting your filters to see more results'
              : 'Get started by uploading your first resource'
            }
          </p>
          <Button>
            <Upload className="h-4 w-4 mr-2" />
            Upload Resource
          </Button>
        </motion.div>
      )}
    </div>
  );
};

export default TeacherResources;