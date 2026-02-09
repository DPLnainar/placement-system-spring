import React, { useState, useEffect } from 'react'
import { Building, Plus, Search, AlertCircle, RefreshCw } from 'lucide-react'
import ApiService from '../../services/ApiService'
import AddTenantModal from './AddTenantModal'
import TenantDetailsModal from './TenantDetailsModal'

const TenantManagement = () => {
    const [tenants, setTenants] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [showAddModal, setShowAddModal] = useState(false)
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [selectedTenant, setSelectedTenant] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')

    const fetchTenants = async () => {
        setLoading(true)
        setError(null)
        try {
            let query = '/super-admin/tenants?'
            if (searchQuery) query += `search=${encodeURIComponent(searchQuery)}&`

            const response = await ApiService.get(query)
            setTenants(response.content || response || [])
        } catch (err) {
            console.error(err)
            setError("Failed to load tenants.")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTenants()
        }, 500)
        return () => clearTimeout(timer)
    }, [searchQuery])

    const StatusPill = ({ status }) => {
        const isSuccess = status === 'ACTIVE'
        const colorClass = isSuccess
            ? 'bg-green-400/10 text-green-400 ring-green-400/20'
            : 'bg-red-400/10 text-red-400 ring-red-400/20'

        return (
            <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${colorClass}`}>
                {status}
            </span>
        )
    }

    return (
        <div className="bg-[#1e293b] min-h-screen p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header / Actions */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-2">Tenant Management</h2>
                        <p className="text-gray-400">Manage colleges, subscriptions, and access.</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/20 hover:bg-purple-500 transition-all hover:-translate-y-0.5"
                    >
                        <Plus className="-ml-0.5 mr-2 h-4 w-4" aria-hidden="true" />
                        Onboard College
                    </button>
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mb-6 bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <div className="relative flex-1">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Search className="h-5 w-5 text-gray-500" aria-hidden="true" />
                        </div>
                        <input
                            type="text"
                            className="block w-full rounded-lg border-0 bg-black/20 py-2.5 pl-10 text-white shadow-sm ring-1 ring-inset ring-white/10 placeholder:text-gray-500 focus:ring-2 focus:ring-inset focus:ring-purple-500 sm:text-sm sm:leading-6 transition-all"
                            placeholder="Search by college name, slug, or admin email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={fetchTenants}
                        className="inline-flex items-center justify-center rounded-lg bg-white/5 px-4 py-2.5 text-sm font-semibold text-gray-200 shadow-sm hover:bg-white/10 ring-1 ring-inset ring-white/10 transition-colors"
                    >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Refresh
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white/5 shadow-2xl rounded-xl border border-white/10 overflow-hidden backdrop-blur-sm">
                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center py-20 text-red-400">
                            <AlertCircle className="h-10 w-10 mb-4" />
                            <p>{error}</p>
                            <button onClick={fetchTenants} className="mt-4 text-sm underline text-white hover:text-purple-400">Try Again</button>
                        </div>
                    ) : tenants.length === 0 ? (
                        <div className="text-center py-20 text-gray-400">
                            <Building className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium text-gray-300">No tenants found.</p>
                            <p className="text-sm">Get started by onboarding a new college.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-white/10">
                                <thead className="bg-black/20">
                                    <tr>
                                        <th scope="col" className="py-4 pl-6 pr-3 text-left text-sm font-semibold text-gray-200">College</th>
                                        <th scope="col" className="px-3 py-4 text-left text-sm font-semibold text-gray-200">Plan</th>
                                        <th scope="col" className="px-3 py-4 text-left text-sm font-semibold text-gray-200">Status</th>
                                        <th scope="col" className="px-3 py-4 text-left text-sm font-semibold text-gray-200">Created</th>
                                        <th scope="col" className="relative py-4 pl-3 pr-6">
                                            <span className="sr-only">Actions</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10 bg-transparent">
                                    {tenants.map((tenant) => (
                                        <tr key={tenant.id} className="hover:bg-white/5 transition-colors group">
                                            <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20 group-hover:bg-purple-500/20 transition-colors">
                                                        <Building className="h-5 w-5" />
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="font-medium text-white">{tenant.name}</div>
                                                        <div className="text-gray-500 text-xs mt-0.5">https://{tenant.domainUrl}.placement-os.com</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                                                <div className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-400/10 text-blue-400 ring-1 ring-inset ring-blue-400/20">
                                                    {tenant.subscriptionType}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                                                <StatusPill status={tenant.tenantStatus} />
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                                                {new Date(tenant.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="relative whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm font-medium">
                                                <button
                                                    onClick={() => {
                                                        setSelectedTenant(tenant)
                                                        setShowDetailsModal(true)
                                                    }}
                                                    className="text-purple-400 hover:text-purple-300 transition-colors"
                                                >
                                                    Manage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <AddTenantModal
                    isOpen={showAddModal}
                    onClose={() => setShowAddModal(false)}
                    onSuccess={() => {
                        fetchTenants()
                    }}
                />

                <TenantDetailsModal
                    tenant={selectedTenant}
                    isOpen={showDetailsModal}
                    onClose={() => {
                        setShowDetailsModal(false)
                        setSelectedTenant(null)
                    }}
                    onUpdate={() => {
                        fetchTenants()
                    }}
                />
            </div>
        </div>
    )
}

export default TenantManagement
