import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell,
  Calendar,
  Download,
  Eye,
  Filter,
  Search,
  Pin,
  AlertCircle,
  Info,
  FileText
} from 'lucide-react';
import { announcementsAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  useEffect(() => {
    loadAnnouncements();
  }, []);

  useEffect(() => {
    filterAnnouncements();
  }, [announcements, searchTerm, priorityFilter]);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      const response = await announcementsAPI.getAnnouncements();
      
      if (response.data.success) {
        setAnnouncements(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAnnouncements = () => {
    let filtered = announcements;

    if (searchTerm) {
      filtered = filtered.filter(announcement =>
        announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        announcement.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        announcement.author.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(announcement => announcement.priority === priorityFilter);
    }

    // Sort by pinned first, then by date (newest first)
    filtered.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    setFilteredAnnouncements(filtered);
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return AlertCircle;
      case 'medium': return Info;
      case 'low': return Bell;
      default: return Bell;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const handleDownload = async (announcement) => {
    if (announcement.fileUrl) {
      try {
        // Create a temporary link to download the file
        const link = document.createElement('a');
        link.href = announcement.fileUrl;
        link.download = announcement.fileName || 'document';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (error) {
        console.error('Error downloading file:', error);
      }
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Announcements</h1>
          <p className="text-gray-600 mt-2">Stay updated with important university notices</p>
        </div>
        <div className="flex items-center gap-x-2 text-sm text-gray-500">
          <Bell className="h-4 w-4" />
          <span>{announcements.filter(a => !a.read).length} unread</span>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          <option value="all">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Announcements List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 space-y-4"
        >
          {filteredAnnouncements.map((announcement, index) => {
            const PriorityIcon = getPriorityIcon(announcement.priority);
            return (
              <motion.div
                key={announcement._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.01 }}
              >
                <Card 
                  className={`hover:shadow-lg transition-all duration-300 cursor-pointer border-l-4 ${
                    announcement.isPinned ? 'border-yellow-400' : 'border-transparent'
                  } ${!announcement.read ? 'bg-blue-50 border-blue-200' : ''}`}
                  onClick={() => {
                    setSelectedAnnouncement(announcement);
                  }}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-x-2 mb-2">
                          {announcement.isPinned && (
                            <Pin className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          )}
                          <h3 className={`font-semibold text-gray-900 ${!announcement.read ? 'text-blue-900' : ''}`}>
                            {announcement.title}
                          </h3>
                        </div>
                        
                        <p className="text-gray-600 line-clamp-2 mb-3">
                          {announcement.content}
                        </p>

                        <div className="flex items-center gap-x-4 text-sm text-gray-500">
                          <div className="flex items-center gap-x-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(announcement.createdAt).toLocaleDateString()}
                          </div>
                          <span>By: {announcement.author?.name || 'Admin'}</span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center gap-x-1 ${getPriorityColor(announcement.priority)}`}>
                            <PriorityIcon className="h-3 w-3" />
                            {announcement.priority.charAt(0).toUpperCase() + announcement.priority.slice(1)}
                          </span>
                          {announcement.fileUrl && (
                            <span className="flex items-center gap-x-1 text-blue-600">
                              <FileText className="h-3 w-3" />
                              Attachment
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-x-2 ml-4">
                        {announcement.fileUrl && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex items-center gap-x-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(announcement);
                            }}
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                        )}
                        <Eye className="h-4 w-4 text-gray-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Selected Announcement Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {selectedAnnouncement ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-x-2 mb-2">
                  {selectedAnnouncement.isPinned && (
                    <Pin className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedAnnouncement.title}
                  </h3>
                </div>
                <div className="flex items-center gap-x-4 text-sm text-gray-500">
                  <div className="flex items-center gap-x-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(selectedAnnouncement.createdAt).toLocaleDateString()}
                  </div>
                  <span>By: {selectedAnnouncement.author?.name || 'Admin'}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-gray-700 leading-relaxed">
                    {selectedAnnouncement.content}
                  </p>
                </div>

                {selectedAnnouncement.fileUrl && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-x-2">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-blue-900">
                            {selectedAnnouncement.fileName || 'Download File'}
                          </p>
                          <p className="text-sm text-blue-600">Click to download</p>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex items-center gap-x-1"
                        onClick={() => handleDownload(selectedAnnouncement)}
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Department:</span>
                      <p className="font-medium text-gray-900">
                        {selectedAnnouncement.targetDepartment?.name || 'All Departments'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Priority:</span>
                      <p className="font-medium text-gray-900 capitalize">
                        {selectedAnnouncement.priority}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select an Announcement</h3>
                <p className="text-gray-500">Click on any announcement to view its details</p>
              </CardContent>
            </Card>
          )}

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Announcements Summary</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: 'Total Announcements', value: announcements.length, color: 'text-blue-600' },
                  { label: 'High Priority', value: announcements.filter(a => a.priority === 'high').length, color: 'text-red-600' },
                  { label: 'With Attachments', value: announcements.filter(a => a.fileUrl).length, color: 'text-green-600' },
                  { label: 'Pinned', value: announcements.filter(a => a.isPinned).length, color: 'text-yellow-600' },
                ].map((stat, index) => (
                  <div key={stat.label} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{stat.label}</span>
                    <span className={`text-sm font-semibold ${stat.color}`}>
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Empty State */}
      {filteredAnnouncements.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No announcements found</h3>
          <p className="text-gray-500">
            {searchTerm || priorityFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'No announcements available at the moment'
            }
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default StudentAnnouncements;