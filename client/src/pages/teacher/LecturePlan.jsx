import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  BookOpen,
  Plus,
  FileText,
  Download,
  Edit,
  Trash2
} from 'lucide-react';
import { sectionsAPI, lecturePlanAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const TeacherLecturePlan = () => {
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherSections();
  }, []);

  useEffect(() => {
    if (selectedSection) {
      fetchLectureMaterials();
    }
  }, [selectedSection, selectedWeek]);

  const fetchTeacherSections = async () => {
    try {
      const response = await sectionsAPI.getTeacherSections();
      if (response.data.success) {
        setSections(response.data.data || []);
        if (response.data.data.length > 0) {
          setSelectedSection(response.data.data[0]._id);
        }
      }
    } catch (error) {
      console.error('Error fetching sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLectureMaterials = async () => {
    try {
      const response = await lecturePlanAPI.getTeacherLecturePlan({
        section: selectedSection,
        week: selectedWeek
      });
      if (response.data.success) {
        setMaterials(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching lecture materials:', error);
    }
  };

  const handleAddMaterials = async (materialsData) => {
    try {
      await lecturePlanAPI.addLectureMaterials({
        sectionId: selectedSection,
        week: selectedWeek,
        ...materialsData
      });
      fetchLectureMaterials(); // Refresh
    } catch (error) {
      console.error('Error adding materials:', error);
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
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lecture Plan</h1>
          <p className="text-gray-600 mt-2">Manage lecture materials and weekly plans</p>
        </div>
      </motion.div>

      {/* Controls */}
      <div className="flex gap-4">
        <select
          value={selectedSection}
          onChange={(e) => setSelectedSection(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          {sections.map(section => (
            <option key={section._id} value={section._id}>
              {section.name} - {section.subject?.name}
            </option>
          ))}
        </select>
        
        <select
          value={selectedWeek}
          onChange={(e) => setSelectedWeek(parseInt(e.target.value))}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          {Array.from({ length: 16 }, (_, i) => i + 1).map(week => (
            <option key={week} value={week}>Week {week}</option>
          ))}
        </select>
      </div>

      {/* Add Materials Form and Materials List would go here */}
      {/* Similar to student view but with edit/delete capabilities */}
    </div>
  );
};

export default TeacherLecturePlan;