import React, { useState } from 'react'
import { X, Building, CreditCard, Shield, Users, Save, AlertCircle, CheckCircle } from 'lucide-react'
import ApiService from '../../services/ApiService'

const TenantDetailsModal = ({ tenant, isOpen, onClose, onUpdate }) => {
    const [activeTab, setActiveTab] = useState('details')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(null)
    const [error, setError] = useState(null)

    // Form states
    const [formData, setFormData] = useState({
        name: tenant?.name || '',
        phone: tenant?.phone || '',
        city: tenant?.city || '',
        state: tenant?.state || '',
        subscriptionType: tenant?.subscriptionType || 'PRO',
        tenantStatus: tenant?.tenantStatus || 'ACTIVE'
    })

    if (!isOpen || !tenant) return null

    const handleUpdateDetails = async () => {
        setLoading(true)
        setError(null)
        setSuccess(null)
        try {
            await ApiService.patch(`/super-admin/tenants/${tenant.id}`, {
                name: formData.name,
                phone: formData.phone,
                city: formData.city,
                state: formData.state
            })
            setSuccess('Tenant details updated successfully!')
            setTimeout(() => {
                onUpdate()
                onClose()
            }, 1500)
        } catch (err) {
            setError(err.message || 'Failed to update tenant')
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateSubscription = async () => {
        setLoading(true)
        setError(null)
        setSuccess(null)
        try {
            await ApiService.patch(`/super-admin/tenants/${tenant.id}/status`, {
                subscriptionType: formData.subscriptionType
            })
            setSuccess('Subscription plan updated successfully!')
            setTimeout(() => {
                onUpdate()
                onClose()
            }, 1500)
        } catch (err) {
            setError(err.message || 'Failed to update subscription')
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateStatus = async (newStatus) => {
        setLoading(true)
        setError(null)
        setSuccess(null)
        try {
            await ApiService.patch(`/super-admin/tenants/${tenant.id}/status`, {
                tenantStatus: newStatus,
                isActive: newStatus === 'ACTIVE'
            })
            setSuccess(`Tenant ${newStatus.toLowerCase()} successfully!`)
            setTimeout(() => {
                onUpdate()
                onClose()
            }, 1500)
        } catch (err) {
            setError(err.message || 'Failed to update status')
        } finally {
            setLoading(false)
        }
    }

    const tabs = [
        { id: 'details', label: 'Details', icon: Building },
        { id: 'subscription', label: 'Subscription', icon: CreditCard },
        { id: 'status', label: 'Status', icon: Shield },
        { id: 'admins', label: 'Admins', icon: Users }
    ]

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-3xl transform rounded-2xl bg-[#1e293b] border border-white/10 shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                    <div>
                        <h2 className="text-xl font-bold text-white">Manage Tenant</h2>
                        <p className="text-sm text-gray-400 mt-1">{tenant.name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="border-b border-white/10 px-6">
                    <nav className="flex space-x-8">
                        {tabs.map((tab) => {
                            const Icon = tab.icon
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                                        ? 'border-purple-500 text-purple-400'
                                        : 'border-transparent text-gray-400 hover:text-gray-300'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    {tab.label}
                                </button>
                            )
                        })}
                    </nav>
                </div>

                {/* Content */}
                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    {/* Success/Error Messages */}
                    {success && (
                        <div className="mb-4 flex items-center gap-3 rounded-lg bg-green-900/50 p-3 text-green-200 border border-green-500/30">
                            <CheckCircle className="h-5 w-5 flex-shrink-0" />
                            <p className="text-sm">{success}</p>
                        </div>
                    )}
                    {error && (
                        <div className="mb-4 flex items-center gap-3 rounded-lg bg-red-900/50 p-3 text-red-200 border border-red-500/30">
                            <AlertCircle className="h-5 w-5 flex-shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    {/* Details Tab */}
                    {activeTab === 'details' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1.5">College Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 px-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Domain</label>
                                    <input
                                        type="text"
                                        value={tenant.domainUrl}
                                        disabled
                                        className="block w-full rounded-lg border border-white/10 bg-black/40 py-2.5 px-3 text-gray-500 sm:text-sm cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Phone</label>
                                    <input
                                        type="text"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 px-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                        placeholder="+1234567890"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1.5">City</label>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                        className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 px-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                        placeholder="City"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1.5">State</label>
                                <input
                                    type="text"
                                    value={formData.state}
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                    className="block w-full rounded-lg border border-white/10 bg-black/20 py-2.5 px-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm"
                                    placeholder="State"
                                />
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={handleUpdateDetails}
                                    disabled={loading}
                                    className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <Save className="h-4 w-4" />
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Subscription Tab */}
                    {activeTab === 'subscription' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                {['STARTER', 'PRO', 'ENTERPRISE'].map((plan) => (
                                    <button
                                        key={plan}
                                        onClick={() => setFormData({ ...formData, subscriptionType: plan })}
                                        className={`p-4 rounded-lg border-2 transition-all ${formData.subscriptionType === plan
                                            ? 'border-purple-500 bg-purple-500/10'
                                            : 'border-white/10 bg-black/20 hover:border-white/20'
                                            }`}
                                    >
                                        <div className="text-center">
                                            <div className={`text-lg font-bold ${formData.subscriptionType === plan ? 'text-purple-400' : 'text-white'}`}>
                                                {plan}
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1">
                                                {plan === 'STARTER' && 'Basic features'}
                                                {plan === 'PRO' && 'Standard + Analytics'}
                                                {plan === 'ENTERPRISE' && 'All features'}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
                                <p className="text-sm text-blue-300">
                                    Current Plan: <span className="font-semibold">{tenant.subscriptionType}</span>
                                </p>
                                <p className="text-xs text-blue-400 mt-1">
                                    Changing the subscription plan will take effect immediately.
                                </p>
                            </div>

                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={handleUpdateSubscription}
                                    disabled={loading || formData.subscriptionType === tenant.subscriptionType}
                                    className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <Save className="h-4 w-4" />
                                    {loading ? 'Updating...' : 'Update Plan'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Status Tab */}
                    {activeTab === 'status' && (
                        <div className="space-y-4">
                            <div className="bg-gray-800/50 rounded-lg p-4 border border-white/10">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-sm font-medium text-white">Current Status</h3>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {tenant.tenantStatus === 'ACTIVE' ? 'Tenant is fully operational' : 'Tenant is currently suspended'}
                                        </p>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${tenant.tenantStatus === 'ACTIVE'
                                        ? 'bg-green-400/10 text-green-400 ring-1 ring-green-400/20'
                                        : 'bg-red-400/10 text-red-400 ring-1 ring-red-400/20'
                                        }`}>
                                        {tenant.tenantStatus}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {tenant.tenantStatus === 'ACTIVE' ? (
                                    <button
                                        onClick={() => handleUpdateStatus('SUSPENDED')}
                                        disabled={loading}
                                        className="w-full flex items-center justify-between p-4 rounded-lg border border-red-500/30 bg-red-900/20 hover:bg-red-900/30 transition-colors disabled:opacity-50"
                                    >
                                        <div className="text-left">
                                            <div className="text-sm font-medium text-red-300">Suspend Tenant</div>
                                            <div className="text-xs text-red-400 mt-1">Temporarily disable access to this tenant</div>
                                        </div>
                                        <Shield className="h-5 w-5 text-red-400" />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleUpdateStatus('ACTIVE')}
                                        disabled={loading}
                                        className="w-full flex items-center justify-between p-4 rounded-lg border border-green-500/30 bg-green-900/20 hover:bg-green-900/30 transition-colors disabled:opacity-50"
                                    >
                                        <div className="text-left">
                                            <div className="text-sm font-medium text-green-300">Activate Tenant</div>
                                            <div className="text-xs text-green-400 mt-1">Restore full access to this tenant</div>
                                        </div>
                                        <CheckCircle className="h-5 w-5 text-green-400" />
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Admins Tab */}
                    {activeTab === 'admins' && (
                        <div className="space-y-4">
                            <div className="bg-gray-800/50 rounded-lg p-4 border border-white/10">
                                <h3 className="text-sm font-medium text-white mb-3">Password Management</h3>
                                <p className="text-xs text-gray-400 mb-4">
                                    Reset the admin password for this tenant to the default password.
                                </p>

                                <button
                                    onClick={async () => {
                                        if (!window.confirm('Reset admin password to "Admin@123"? The admin will need to use this password to log in.')) {
                                            return
                                        }
                                        setLoading(true)
                                        setError(null)
                                        setSuccess(null)
                                        try {
                                            const response = await ApiService.post(`/super-admin/tenants/${tenant.id}/reset-admin-password`, {
                                                newPassword: 'Admin@123'
                                            })
                                            setSuccess(`Password reset successfully! New password: ${response.newPassword}`)
                                        } catch (err) {
                                            setError(err.message || 'Failed to reset password')
                                        } finally {
                                            setLoading(false)
                                        }
                                    }}
                                    disabled={loading}
                                    className="w-full flex items-center justify-between p-4 rounded-lg border border-purple-500/30 bg-purple-900/20 hover:bg-purple-900/30 transition-colors disabled:opacity-50"
                                >
                                    <div className="text-left">
                                        <div className="text-sm font-medium text-purple-300">Reset Admin Password</div>
                                        <div className="text-xs text-purple-400 mt-1">Set password to: Admin@123</div>
                                    </div>
                                    <Shield className="h-5 w-5 text-purple-400" />
                                </button>
                            </div>

                            <div className="bg-gray-800/50 rounded-lg p-4 border border-white/10">
                                <h3 className="text-sm font-medium text-white mb-3">Tenant Administrators</h3>
                                <p className="text-xs text-gray-400">
                                    Admin user management coming soon. This will allow you to view and manage all admin users for this tenant.
                                </p>
                            </div>

                            <div className="text-center py-8 text-gray-500">
                                <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                                <p className="text-sm">Admin user list will be displayed here</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default TenantDetailsModal
