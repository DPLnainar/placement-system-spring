import React, { useState, useEffect } from 'react'
import { Navbar } from '../components/Navbar'
import { studentService } from '../services/authService'
import { CheckCircle, XCircle, Clock } from 'lucide-react'

export const ApplicationsPage = () => {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await studentService.getApplications()
        // Extract content if response is a Page object, otherwise use as array
        const appsData = response?.content || (Array.isArray(response) ? response : [])
        setApplications(appsData)
      } catch (err) {
        setError('Failed to load applications')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  const getStatusIcon = (status) => {
    switch (status) {
      case 'APPROVED':
        return <CheckCircle className="text-green-600" size={20} />
      case 'REJECTED':
        return <XCircle className="text-red-600" size={20} />
      default:
        return <Clock className="text-yellow-600" size={20} />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-700'
      case 'REJECTED':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-yellow-100 text-yellow-700'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-600 mt-2">Track the status of your job applications</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading applications...</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            {applications.length === 0 ? (
              <div className="p-8 text-center">
                <Clock size={40} className="mx-auto mb-4 opacity-30" />
                <p className="text-gray-600">No applications yet. Start applying to jobs!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Company</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Position</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Applied Date</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {applications.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">Company Name</td>
                        <td className="px-6 py-4 text-sm text-gray-900">Job Title</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(app.applicationDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(app.status)}
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
