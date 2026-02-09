import React, { useState, useEffect } from 'react'
import { Navbar } from '../components/Navbar'
import { studentService, authService } from '../services/authService'
import { useAuthStore } from '../store/useStore'
import { User } from 'lucide-react'

export const ProfilePage = () => {
  const { user, setUser } = useAuthStore()
  const [profile, setProfile] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await studentService.getProfile()
        if (response?.data) {
          setProfile(response.data)
          setFormData({
            firstName: response.data.user?.firstName || '',
            lastName: response.data.user?.lastName || '',
            phoneNumber: response.data.user?.phoneNumber || '',
          })
        }
      } catch (err) {
        setError('Failed to load profile')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await studentService.updateProfile(formData)
      setUser({ ...user, ...formData })
      setIsEditing(false)
      alert('Profile updated successfully!')
    } catch (err) {
      setError(err.message || 'Failed to update profile')
    }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0]
    if (file) {
      try {
        await studentService.uploadResume(file)
        alert('Resume uploaded successfully!')
      } catch (err) {
        alert(err.message || 'Failed to upload resume')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-gray-50 to-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-8 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg text-red-700 font-medium shadow-sm">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-24">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-300 border-t-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-6 text-lg font-medium">Loading your profile...</p>
          </div>
        ) : (
          <>
            {/* Profile Header Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900">My Profile</h1>
                  <p className="text-gray-600 text-sm mt-2">Manage your personal information</p>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:shadow-lg transition transform hover:scale-105"
                  >
                    ✏️ Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleUpdate} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="profileFirstName" className="block text-gray-800 font-semibold mb-3 text-sm uppercase tracking-wide">First Name</label>
                      <input
                        id="profileFirstName"
                        type="text"
                        name="firstName"
                        autoComplete="given-name"
                        value={formData.firstName}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="profileLastName" className="block text-gray-800 font-semibold mb-3 text-sm uppercase tracking-wide">Last Name</label>
                      <input
                        id="profileLastName"
                        type="text"
                        name="lastName"
                        autoComplete="family-name"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phoneNumber" className="block text-gray-800 font-semibold mb-3 text-sm uppercase tracking-wide">Phone Number</label>
                    <input
                      id="phoneNumber"
                      type="tel"
                      name="phoneNumber"
                      autoComplete="tel"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      required
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-lg hover:shadow-lg transition transform hover:scale-105"
                    >
                      ✅ Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-gray-50 p-6 rounded-xl border border-blue-100">
                    <p className="text-gray-700 text-xs font-bold uppercase tracking-widest text-gray-600">First Name</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{user?.firstName}</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-gray-50 p-6 rounded-xl border border-blue-100">
                    <p className="text-gray-700 text-xs font-bold uppercase tracking-widest text-gray-600">Last Name</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{user?.lastName}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-gray-50 p-6 rounded-xl border border-purple-100">
                    <p className="text-gray-700 text-xs font-bold uppercase tracking-widest text-gray-600">Email</p>
                    <p className="text-xl font-semibold text-gray-900 mt-2 break-all">{user?.email}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-gray-50 p-6 rounded-xl border border-purple-100">
                    <p className="text-gray-700 text-xs font-bold uppercase tracking-widest text-gray-600">Phone</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{user?.phoneNumber}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Resume Card */}
            {user?.role === 'STUDENT' && (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                <h2 className="text-3xl font-bold text-gray-900 mb-8">📄 Resume</h2>

                <div className="border-3 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-blue-500 hover:bg-blue-50 transition duration-300 cursor-pointer">
                  <User size={60} className="mx-auto mb-6 text-gray-400" />
                  <p className="text-gray-800 font-bold text-lg mb-2">Upload Your Resume</p>
                  <p className="text-gray-500 text-base mb-6">PDF, DOC, or DOCX (Max 5MB)</p>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeUpload}
                      className="hidden"
                    />
                    <span className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-lg hover:shadow-lg transition transform hover:scale-105 inline-block">
                      📁 Choose File
                    </span>
                  </label>
                </div>

                <div className="mt-8 text-center">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">OR</h3>
                  <button
                    onClick={async () => {
                      try {
                        const blob = await studentService.downloadResume();
                        const url = window.URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.setAttribute('download', 'My_Resume.pdf');
                        document.body.appendChild(link);
                        link.click();
                        link.remove();
                      } catch (err) {
                        alert('Failed to download resume: ' + err.message);
                      }
                    }}
                    className="px-8 py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white font-bold rounded-lg hover:shadow-lg transition transform hover:scale-105 inline-block"
                  >
                    📄 Generate Resume (PDF)
                  </button>
                  <p className="text-gray-500 text-sm mt-2">Auto-generate a professional resume from your profile details</p>
                </div>

                {profile?.resumeS3Url && (
                  <div className="mt-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl">
                    <p className="text-green-700 font-bold text-lg">✅ Resume uploaded successfully!</p>
                    <p className="text-green-600 text-sm mt-2">Your resume is ready for company applications.</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
