import React, { useState, useEffect } from 'react'
import { Search, RefreshCw, AlertCircle, User, Filter, MoreVertical, Building } from 'lucide-react'
import ApiService from '../../services/ApiService'

const GlobalUserManagementTable = () => {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)

    const fetchUsers = async () => {
        setLoading(true)
        setError(null)
        try {
            let query = `/super-admin/users?page=${page}&size=10`
            if (searchQuery) query += `&search=${encodeURIComponent(searchQuery)}`

            const response = await ApiService.get(query)
            // Handle both Page<UserDTO> structure and raw list
            const content = response.content || response
            setUsers(Array.isArray(content) ? content : [])
            setTotalPages(response.totalPages || 0)
        } catch (err) {
            console.error(err)
            setError(err.message || "Failed to load users.")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchUsers()
        }, 500)
        return () => clearTimeout(timer)
    }, [searchQuery, page])

    const StatusPill = ({ status }) => {
        const isActive = status === true || status === 'ACTIVE'
        return (
            <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${isActive ? 'bg-green-400/10 text-green-400 ring-green-400/20' : 'bg-red-400/10 text-red-400 ring-red-400/20'}`}>
                {isActive ? 'Active' : 'Inactive'}
            </span>
        )
    }

    const RoleBadge = ({ role }) => {
        const colors = {
            'SUPER_ADMIN': 'bg-purple-400/10 text-purple-400 ring-purple-400/20',
            'ADMIN': 'bg-blue-400/10 text-blue-400 ring-blue-400/20',
            'MODERATOR': 'bg-amber-400/10 text-amber-400 ring-amber-400/20',
            'STUDENT': 'bg-pink-400/10 text-pink-400 ring-pink-400/20'
        }
        const colorClass = colors[role] || 'bg-gray-400/10 text-gray-400 ring-gray-400/20'

        return (
            <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${colorClass}`}>
                {role}
            </span>
        )
    }

    return (
        <div className="bg-[#1e293b] rounded-xl border border-white/10 overflow-hidden shadow-2xl">
            {/* Toolbar */}
            <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/5">
                <div className="relative w-full sm:w-96">
                    <input
                        type="text"
                        placeholder="Search users..."
                        className="w-full bg-black/20 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
                </div>
                <button
                    onClick={fetchUsers}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
                >
                    <RefreshCw className="h-5 w-5" />
                </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/10 bg-black/20 text-gray-400 text-sm uppercase tracking-wider">
                            <th className="p-4 font-medium">User</th>
                            <th className="p-4 font-medium">Role</th>
                            <th className="p-4 font-medium">Tenant</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium">Joined</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center">
                                    <div className="flex justify-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                                    </div>
                                </td>
                            </tr>
                        ) : error ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center text-red-400">
                                    <div className="flex flex-col items-center gap-2">
                                        <AlertCircle className="h-6 w-6" />
                                        <span>{error}</span>
                                    </div>
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="p-8 text-center text-gray-500">
                                    No users found
                                </td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold border border-purple-500/30">
                                                {user.firstName?.charAt(0) || user.email?.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-white">{user.firstName} {user.lastName}</div>
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <RoleBadge role={user.role} />
                                    </td>
                                    <td className="p-4 text-gray-300 text-sm">
                                        {/* Ideally fetch tenant name mostly we just have ID or Name if DTO updated */}
                                        {/* For global list we might need to update DTO to include tenantName, for now just placeholder or icon */}
                                        <div className="flex items-center gap-2 text-gray-400">
                                            <Building className="h-3 w-3" />
                                            <span>{user.departmentName || 'Global'}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <StatusPill status={user.isActive} />
                                    </td>
                                    <td className="p-4 text-gray-500 text-sm">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 text-right">
                                        <button className="text-gray-400 hover:text-white transition-colors">
                                            <MoreVertical className="h-5 w-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls could go here */}
        </div>
    )
}

export default GlobalUserManagementTable
