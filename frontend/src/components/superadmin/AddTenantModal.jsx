import React, { useState } from 'react'
import { X, Loader2, AlertCircle, Building, Globe, User, Mail } from 'lucide-react'
import ApiService from '../../services/ApiService'

const AddTenantModal = ({ isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        collegeName: '',
        domainSlug: '',
        adminEmail: '',
        subscriptionPlan: 'PRO', // Default
        adminFirstName: '',
        adminLastName: ''
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Auto-generate slug from name if empty
    const handleNameChange = (e) => {
        const name = e.target.value
        setFormData(prev => ({
            ...prev,
            collegeName: name,
            domainSlug: prev.domainSlug || name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            await ApiService.post('/super-admin/tenants', formData)
            onSuccess()
            onClose()
            // Reset form
            setFormData({
                collegeName: '',
                domainSlug: '',
                adminEmail: '',
                subscriptionPlan: 'PRO',
                adminFirstName: '',
                adminLastName: ''
            })
        } catch (err) {
            // Extract detailed validation errors if available
            const errorMessage = err.response?.data?.errors
                ? Object.values(err.response.data.errors).join(', ')
                : err.response?.data?.message
                || err.message
                || "Failed to provision tenant"
            setError(errorMessage)
            console.error('Tenant creation error:', err.response?.data || err)
        } finally {
            setLoading(false)
        }
    }


    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Panel */}
            <div className="relative w-full max-w-lg transform rounded-2xl bg-[#1e293b] border border-white/10 shadow-2xl transition-all">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                    <div>
                        <h2 className="text-xl font-bold text-white">Onboard New College</h2>
                        <p className="text-sm text-gray-400 mt-1">Provision a new tenant environment.</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {error && (
                        <div className="flex items-center gap-3 rounded-lg bg-red-900/50 p-3 text-red-200 border border-red-500/30">
                            <AlertCircle className="h-5 w-5 flex-shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* College Name & Slug */}
                        <div className="grid gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1.5">College Name</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Building className="h-4 w-4 text-gray-500" />
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        value={formData.collegeName}
                                        onChange={handleNameChange}
                                        className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 pl-10 pr-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                        placeholder="e.g. St. Xavier's College"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1.5">Subdomain</label>
                                <div className="flex rounded-lg border border-white/10 bg-black/20">
                                    <span className="flex select-none items-center pl-3 pr-1 text-gray-500 sm:text-sm bg-transparent border-r border-white/5">
                                        <Globe className="h-4 w-4 mr-2" />
                                        https://
                                    </span>
                                    <input
                                        type="text"
                                        required
                                        value={formData.domainSlug}
                                        onChange={e => setFormData({ ...formData, domainSlug: e.target.value })}
                                        className="flex-1 border-0 bg-transparent py-2.5 pl-2 text-white placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        placeholder="slug"
                                    />
                                    <span className="flex select-none items-center pr-3 text-gray-500 sm:text-sm bg-transparent border-l border-white/5">
                                        .placement-os.com
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1.5">Subscription Plan</label>
                                <select
                                    value={formData.subscriptionPlan}
                                    onChange={e => setFormData({ ...formData, subscriptionPlan: e.target.value })}
                                    className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 px-3 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm [&>option]:text-black"
                                >
                                    <option value="STARTER">Starter (Free)</option>
                                    <option value="PRO">Pro (Standard)</option>
                                    <option value="ENTERPRISE">Enterprise</option>
                                </select>
                            </div>
                        </div>

                        {/* Admin Details */}
                        <div className="pt-4 border-t border-white/10">
                            <h3 className="text-sm font-semibold text-purple-400 mb-3">Root Admin Configuration</h3>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1.5">First Name</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <User className="h-4 w-4 text-gray-500" />
                                        </div>
                                        <input
                                            type="text"
                                            value={formData.adminFirstName}
                                            onChange={e => setFormData({ ...formData, adminFirstName: e.target.value })}
                                            className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 pl-10 pr-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                            placeholder="John"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Last Name</label>
                                    <input
                                        type="text"
                                        value={formData.adminLastName}
                                        onChange={e => setFormData({ ...formData, adminLastName: e.target.value })}
                                        className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 px-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                        placeholder="Doe"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1.5">Admin Email</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Mail className="h-4 w-4 text-gray-500" />
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        value={formData.adminEmail}
                                        onChange={e => setFormData({ ...formData, adminEmail: e.target.value })}
                                        className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 pl-10 pr-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                        placeholder="admin@college.edu"
                                    />
                                </div>
                                <p className="mt-1.5 text-xs text-gray-500">Login credentials will be sent to this email.</p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg px-4 py-2.5 text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-900/20 hover:bg-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? <><Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" /> Provisioning...</> : 'Provision Tenant'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddTenantModal
