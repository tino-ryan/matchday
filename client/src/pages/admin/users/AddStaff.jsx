// ============================================================================
// ADD STAFF FORM PAGE - Connected to API
// client/src/pages/admin/users/AddStaff.jsx
// ============================================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Shield, Calendar, Save, X, Clock, Loader2 } from 'lucide-react';
import { auth } from '@/services/firebase';
import * as userService from '@/services/userService';
import { toast } from '@/components/common/ToastContainer';

const facilities = [
  'Tennis Court', 
  'Squash Courts', 
  'Swimming Pool', 
  'Gym', 
  'Soccer Field', 
  'Basketball Court'
];

const positions = [
  'General Manager',
  'Facility Head',
  'Tennis Coach',
  'Swimming Coach',
  'Fitness Instructor',
  'Lifeguard',
  'Receptionist',
  'Maintenance Staff',
  'Cleaner',
  'Security Guard',
  'Intern'
];

const workDays = [
  'Monday',
  'Tuesday', 
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export default function AddStaff() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    role: 'facility-staff', // Default to facility-staff
    staffTier: 1,
    position: '',
    department: '',
    assignedFacilities: [],
    workingHours: { start: '08:00', end: '17:00' },
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    hire_date: new Date().toISOString().split('T')[0],
    sendWelcomeEmail: true
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.position) newErrors.position = 'Position is required';
    if (formData.staffTier < 4 && formData.assignedFacilities.length === 0) {
      newErrors.assignedFacilities = 'Select at least one facility (GM has access to all)';
    }
    if (formData.workDays.length === 0) {
      newErrors.workDays = 'Select at least one work day';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setLoading(true);

    try {
      // Create user in Firebase Auth first
      const { createUserWithEmailAndPassword } = await import('firebase/auth');
      
      // Generate a temporary password (should be changed on first login)
      const tempPassword = `Temp${Math.random().toString(36).slice(-8)}!`;
      
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        tempPassword
      );

      const uid = userCredential.user.uid;

      // Prepare user data for Firestore
      const userData = {
        uid,
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone: formData.phone,
        role: formData.staffTier === 4 ? 'admin' : 'facility-staff',
        staffTier: formData.staffTier,
        position: formData.position,
        department: formData.department,
        assignedFacilities: formData.staffTier === 4 ? ['all'] : formData.assignedFacilities,
        workingHours: formData.workingHours,
        workDays: formData.workDays,
        hire_date: formData.hire_date
      };

      // Create user in Firestore via API
      const result = await userService.createUser(userData);

      if (result.success) {
        toast.success(`Staff member ${formData.first_name} ${formData.last_name} created successfully!`);
        
        // TODO: If sendWelcomeEmail is true, trigger email with temp password
        if (formData.sendWelcomeEmail) {
          console.log('Welcome email should be sent to:', formData.email);
          console.log('Temporary password:', tempPassword);
          // You would call an email service here
        }
        if (result.success) {
          // Send welcome email if enabled
          if (formData.sendWelcomeEmail) {
            try {
              await api.post(`/users/${uid}/send-welcome-email`, {
                tempPassword: tempPassword
              });
              toast.success('Welcome email sent!');
            } catch (emailError) {
              console.error('Failed to send welcome email:', emailError);
              toast.warning('User created but welcome email failed to send');
            }
          }
          
          toast.success(`Staff member created successfully!`);
          navigate('/admin/users/staff');
        }
        
        
        // Navigate to staff list
        setTimeout(() => {
          navigate('/admin/users/staff');
        }, 1500);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Failed to create staff:', error);
      
      // Handle specific Firebase Auth errors
      if (error.code === 'auth/email-already-in-use') {
        toast.error('This email is already registered');
        setErrors({ ...errors, email: 'Email already in use' });
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Invalid email address');
        setErrors({ ...errors, email: 'Invalid email' });
      } else if (error.code === 'auth/weak-password') {
        toast.error('Password is too weak');
      } else {
        toast.error(error.message || 'Failed to create staff member');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleFacility = (facility) => {
    setFormData(prev => ({
      ...prev,
      assignedFacilities: prev.assignedFacilities.includes(facility)
        ? prev.assignedFacilities.filter(f => f !== facility)
        : [...prev.assignedFacilities, facility]
    }));
  };

  const toggleWorkDay = (day) => {
    setFormData(prev => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter(d => d !== day)
        : [...prev.workDays, day]
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/admin/users/staff')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-semibold transition-colors"
          disabled={loading}
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Staff
        </button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-2 tracking-tight">
            Add New Staff Member
          </h1>
          <p className="text-base text-gray-600 font-medium">
            Create a new staff account with appropriate permissions
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 shadow-sm">
          
          {/* Personal Information */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Personal Information
            </h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.first_name}
                  onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.first_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="John"
                  disabled={loading}
                />
                {errors.first_name && (
                  <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.last_name}
                  onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.last_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Smith"
                  disabled={loading}
                />
                {errors.last_name && (
                  <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="john.smith@matchday.com"
                  disabled={loading}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+27 11 123 4567"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Role & Permissions */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Role & Permissions
            </h2>
            
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Staff Tier <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.staffTier}
                  onChange={(e) => setFormData({...formData, staffTier: parseInt(e.target.value)})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
                  disabled={loading}
                >
                  <option value={1}>Tier 1 - General Staff</option>
                  <option value={2}>Tier 2 - Deputy / Senior</option>
                  <option value={3}>Tier 3 - Facility Head</option>
                  <option value={4}>Tier 4 - General Manager</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Position <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({...formData, position: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium ${
                    errors.position ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={loading}
                >
                  <option value="">Select Position</option>
                  {positions.map(pos => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
                {errors.position && (
                  <p className="text-red-500 text-xs mt-1">{errors.position}</p>
                )}
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Department
                </label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Operations"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Assigned Facilities {formData.staffTier < 4 && <span className="text-red-500">*</span>}
              </label>
              
              {formData.staffTier === 4 ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700 font-medium">
                  🛡️ General Managers have access to all facilities
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {facilities.map(facility => (
                      <label 
                        key={facility} 
                        className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={formData.assignedFacilities.includes(facility)}
                          onChange={() => toggleFacility(facility)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                          disabled={loading}
                        />
                        <span className="text-sm font-medium text-gray-700">{facility}</span>
                      </label>
                    ))}
                  </div>
                  {errors.assignedFacilities && (
                    <p className="text-red-500 text-xs mt-2">{errors.assignedFacilities}</p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Schedule & Availability */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Schedule & Availability
            </h2>
            
            <div className="space-y-6">
              {/* Working Hours */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Working Hours <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Start Time</label>
                    <input
                      type="time"
                      value={formData.workingHours.start}
                      onChange={(e) => setFormData({
                        ...formData, 
                        workingHours: {...formData.workingHours, start: e.target.value}
                      })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={loading}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">End Time</label>
                    <input
                      type="time"
                      value={formData.workingHours.end}
                      onChange={(e) => setFormData({
                        ...formData, 
                        workingHours: {...formData.workingHours, end: e.target.value}
                      })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              {/* Work Days */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Work Days <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {workDays.map(day => (
                    <label 
                      key={day} 
                      className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={formData.workDays.includes(day)}
                        onChange={() => toggleWorkDay(day)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        disabled={loading}
                      />
                      <span className="text-sm font-medium text-gray-700">{day}</span>
                    </label>
                  ))}
                </div>
                {errors.workDays && (
                  <p className="text-red-500 text-xs mt-2">{errors.workDays}</p>
                )}
              </div>

              {/* Hire Date */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hire Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.hire_date}
                  onChange={(e) => setFormData({...formData, hire_date: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading}
                />
              </div>
              
              <div className="flex items-center">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.sendWelcomeEmail}
                    onChange={(e) => setFormData({...formData, sendWelcomeEmail: e.target.checked})}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    disabled={loading}
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Send welcome email with login details
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="p-6 bg-gray-50 flex flex-col sm:flex-row gap-3 justify-end">
            <button
              type="button"
              onClick={() => navigate('/admin/users/staff')}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
              disabled={loading}
            >
              <X className="w-5 h-5" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Create Staff Account
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}