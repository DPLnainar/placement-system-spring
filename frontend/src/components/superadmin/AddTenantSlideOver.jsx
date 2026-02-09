import React, { useState } from 'react'
import { X, Check, Loader2, AlertCircle } from 'lucide-react'
import ApiService from '../../services/ApiService'

const AddTenantSlideOver = ({ isOpen, onClose, onSuccess }) => {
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
            setError(err.message || "Failed to provision tenant")
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-gray-900/75 backdrop-blur-sm transition-opacity" onClick={onClose} />

            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                <div className="pointer-events-auto w-screen max-w-md transform transition-all duration-500 ease-in-out">
                    <div className="flex h-full flex-col overflow-y-scroll bg-[#1e293b] shadow-xl border-l border-white/10">

                        {/* Header */}
                        <div className="bg-[#0f172a] px-4 py-6 sm:px-6">
                            <div className="flex items-start justify-between">
                                <h2 className="text-xl font-semibold leading-6 text-white">Onboard New College</h2>
                                <div className="ml-3 flex h-7 items-center">
                                    <button
                                        type="button"
                                        className="relative rounded-md text-gray-400 hover:text-white focus:outline-none"
                                        onClick={onClose}
                                    >
                                        <X className="h-6 w-6" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                            <p className="mt-1 text-sm text-gray-400">
                                Provision a new tenant environment and root admin.
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="flex-1 px-4 py-6 sm:px-6 space-y-6">

                            {error && (
                                <div className="rounded-md bg-red-900/50 p-4 border border-red-500/50">
                                    <div className="flex">
                                        <div className="flex-shrink-0">
                                            <AlertCircle className="h-5 w-5 text-red-400" aria-hidden="true" />
                                        </div>
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-red-300">{error}</h3>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label htmlFor="collegeName" className="block text-sm font-medium text-gray-300">
                                    College Name
                                </label>
                                <input
                                    type="text"
                                    name="collegeName"
                                    id="collegeName"
                                    required
                                    value={formData.collegeName}
                                    onChange={handleNameChange}
                                    className="mt-1 block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-purple-500 sm:text-sm sm:leading-6"
                                    placeholder="e.g. St. Xavier's College"
                                />
                            </div>

                            <div>
                                <label htmlFor="domainSlug" className="block text-sm font-medium text-gray-300">
                                    Subdomain Slug
                                </label>
                                <div className="mt-1 flex rounded-md shadow-sm ring-1 ring-inset ring-white/10 focus-within:ring-2 focus-within:ring-purple-500 bg-white/5">
                                    <span className="flex select-none items-center pl-3 text-gray-400 sm:text-sm">https://</span>
                                    <input
                                        type="text"
                                        name="domainSlug"
                                        id="domainSlug"
                                        required
                                        value={formData.domainSlug}
                                        onChange={e => setFormData({ ...formData, domainSlug: e.target.value })}
                                        className="block flex-1 border-0 bg-transparent py-2 pl-1 text-white placeholder:text-gray-500 focus:ring-0 sm:text-sm sm:leading-6"
                                        placeholder="slug"
                                    />
                                    <span className="flex select-none items-center pr-3 text-gray-400 sm:text-sm">.placement-os.com</span>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="subscriptionPlan" className="block text-sm font-medium text-gray-300">
                                    Subscription Plan
                                </label>
                                <select
                                    id="subscriptionPlan"
                                    name="subscriptionPlan"
                                    value={formData.subscriptionPlan}
                                    onChange={e => setFormData({ ...formData, subscriptionPlan: e.target.value })}
                                    className="mt-1 block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-purple-500 sm:text-sm sm:leading-6 [&>option]:text-black"
                                >
                                    <option value="STARTER">Starter (Free)</option>
                                    <option value="PRO">Pro (Standard)</option>
                                    <option value="ENTERPRISE">Enterprise</option>
                                </select>
                            </div>

                            <div className="border-t border-white/10 pt-6">
                                <h3 className="text-sm font-medium text-purple-300 mb-4">Root Admin Details</h3>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label htmlFor="adminFirstName" className="block text-sm font-medium text-gray-300">First Name</label>
                                        <input
                                            type="text"
                                            name="adminFirstName"
                                            id="adminFirstName"
                                            value={formData.adminFirstName}
                                            onChange={e => setFormData({ ...formData, adminFirstName: e.target.value })}
                                            className="mt-1 block w-full rounded-md border-0 bg-white/5 py-1.5 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-purple-500 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="adminLastName" className="block text-sm font-medium text-gray-300">Last Name</label>
                                        <input
                                            type="text"
                                            name="adminLastName"
                                            id="adminLastName"
                                            value={formData.adminLastName}
                                            onChange={e => setFormData({ ...formData, adminLastName: e.target.value })}
                                            className="mt-1 block w-full rounded-md border-0 bg-white/5 py-1.5 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-purple-500 sm:text-sm sm:leading-6"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="adminEmail" className="block text-sm font-medium text-gray-300">
                                        Admin Email <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        name="adminEmail"
                                        id="adminEmail"
                                        required
                                        value={formData.adminEmail}
                                        onChange={e => setFormData({ ...formData, adminEmail: e.target.value })}
                                        className="mt-1 block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-purple-500 sm:text-sm sm:leading-6"
                                        placeholder="cpo@college.edu"
                                    />
                                    <p className="mt-1 text-xs text-gray-400">
                                        Login credentials will be sent here.
                                    </p>
                                </div>
                            </div>

                        </form>

                        {/* Footer */}
                        <div className="flex flex-shrink-0 justify-end px-4 py-4 bg-[#0f172a] border-t border-white/10">
                            <button
                                type="button"
                                className="rounded-md bg-transparent px-3 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-white/10 mr-3"
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={loading}
                                className="inline-flex justify-center rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 disabled:opacity-50 disabled:cursor-not-allowed items-center"
                            >
                                {loading ? <><Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" /> Provisioning...</> : 'Provision Tenant'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddTenantSlideOver
