import { useEffect, useCallback, useMemo, useState, useRef } from 'react'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import DataTable from '@/components/shared/DataTable'
import {
    setTableData,
    setSelectedCustomer,
    setDrawerOpen,
    useAppDispatch,
    useAppSelector,
    Customer,
} from '../store'
import useThemeClass from '@/utils/hooks/useThemeClass'
import CustomerEditDialog from './CustomerEditDialog'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'
import cloneDeep from 'lodash/cloneDeep'
import type { OnSortParam, ColumnDef } from '@/components/shared/DataTable'

const statusColor: Record<string, string> = {
    active: 'bg-emerald-500',
    blocked: 'bg-red-500',
    archived: 'bg-red-500',
}

const DeleteButton = ({ onClick }: { onClick: () => void }) => (
    <button
        onClick={onClick}
        className="text-red-500 hover:text-red-700 cursor-pointer p-1 hover:bg-red-50 rounded transition-colors duration-200"
        title="Archive user"
    >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
    </button>
)

const NameColumn = ({ row }: { row: Customer }) => {
    const { textTheme } = useThemeClass()

    return (
        <div className="flex items-center">
            <Avatar size={28} shape="circle" src={row.img} />
            <Link
                className={`hover:${textTheme} ml-2 rtl:mr-2 font-semibold`}
                to={`/app/crm/customer-details?id=${row.id}`}
            >
                {row.name}
            </Link>
        </div>
    )
}

const CustomersTable = () => {
    const dispatch = useAppDispatch()
    const [data, setData] = useState<Customer[]>([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const axiosLoaded = useRef(false)
    
    const filterData = useAppSelector(
        (state) => state.crmCustomers.data.filterData,
    )

    const { pageIndex, pageSize, sort, query } = useAppSelector(
        (state) => state.crmCustomers.data.tableData,
    )

    // Déclarer fetchUsers en premier
    const fetchUsers = useCallback(async (page: number = pageIndex, perPage: number = pageSize) => {
        if (!window.axios) {
            console.error('Axios not loaded yet')
            return
        }

        setLoading(true)
        try {
            console.log('🔍 Fetching users - page:', page, 'perPage:', perPage)
            
            const response = await window.axios.get(
                `http://localhost:8000/api/users?page=${page}&itemsPerPage=${perPage}`
            )
            
            console.log('📦 API Response:', response.data)
            
            let users = response.data['hydra:member'] || response.data.member || response.data
            let totalItems = response.data.totalItems || response.data['hydra:totalItems'] || 0
            
            if (!Array.isArray(users)) {
                console.error('Users is not an array:', users)
                users = []
            }
            
            const transformedUsers = users.map((user: any) => ({
                id: user.id || Math.random().toString(),
                name: user.fullName || user.username || user.email || 'Unknown',
                email: user.email || 'no-email@example.com',
                img: user.avatar || user.image || '/img/avatars/thumb-1.jpg',
                role: user.company || 'user',
                lastOnline: Math.floor(Date.now() / 1000),
                status: user.archived === true ? 'deleted' : 'active',
                archived: user.archived || false,
                userStatus: user.status, // Garder le status original du backend
                personalInfo: {
                    location: '',
                    title: '',
                    birthday: '',
                    phoneNumber: '',
                    facebook: '',
                    twitter: '',
                    pinterest: '',
                    linkedIn: '',
                },
                orderHistory: [],
                paymentMethod: [],
                subscription: [],
            }))
            
            console.log('✅ Transformed users:', transformedUsers)
            console.log('📊 Total items from API:', totalItems)
            
            setData(transformedUsers)
            setTotal(totalItems)
        } catch (error) {
            console.error('Error fetching users:', error)
            setData([])
            setTotal(0)
        } finally {
            setLoading(false)
        }
    }, [pageIndex, pageSize])

    const tableData = useMemo(
        () => ({ pageIndex, pageSize, sort, query, total }),
        [pageIndex, pageSize, sort, query, total],
    )

    // Fonction pour changer le status de l'utilisateur - AVEC CONFIRMATION
    const handleDelete = useCallback(async (userId: string, userName: string) => {
        // Demander confirmation
        const confirmed = window.confirm(
            `Êtes-vous sûr de vouloir supprimer l'utilisateur "${userName}" ?\n\nCette action ne peut pas être annulée.`
        )
        
        if (!confirmed) {
            console.log('❌ User cancelled deletion')
            return
        }

        try {
            console.log('🗑️ Marking user as deleted:', userId)
            
            // Marquer l'utilisateur comme archivé dans le backend via PATCH
            if (window.axios) {
                try {
                    const payload = { archived: true }
                    console.log('📤 Sending PATCH request with payload:', payload)
                    console.log('📤 URL:', `http://localhost:8000/api/users/${userId}`)
                    
                    const response = await window.axios.patch(
                        `http://localhost:8000/api/users/${userId}`,
                        payload,
                        {
                            headers: {
                                'Content-Type': 'application/merge-patch+json',
                                'Accept': 'application/json'
                            }
                        }
                    )
                    console.log('✅ User marked as deleted in backend:', response.data)
                    
                    // Mettre à jour le status localement
                    setData(prevData => prevData.map(user => 
                        user.id === userId ? { 
                            ...user, 
                            status: 'deleted',
                            archived: true
                        } : user
                    ))
                    console.log('✅ User status updated in table')
                    
                } catch (patchError: any) {
                    console.error('❌ API PATCH failed:', patchError.message)
                    console.error('❌ Error details:', {
                        status: patchError.response?.status,
                        statusText: patchError.response?.statusText,
                        data: patchError.response?.data,
                        headers: patchError.response?.headers
                    })
                    
                    // Afficher le message d'erreur détaillé
                    let errorMessage = 'Erreur lors de la suppression'
                    if (patchError.response?.data?.message) {
                        errorMessage += ': ' + patchError.response.data.message
                    } else if (patchError.response?.data?.detail) {
                        errorMessage += ': ' + patchError.response.data.detail
                    } else if (patchError.response?.data) {
                        errorMessage += ': ' + JSON.stringify(patchError.response.data)
                    }
                    
                    alert(errorMessage)
                }
            }
            
        } catch (error) {
            console.error('❌ Error in delete process:', error)
            alert('Une erreur est survenue lors de la suppression')
        }
    }, [])

    // Load axios script
    useEffect(() => {
        if (!axiosLoaded.current && !window.axios) {
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/axios/1.6.2/axios.min.js'
            script.async = true
            document.body.appendChild(script)
            
            script.onload = () => {
                axiosLoaded.current = true
                fetchUsers(pageIndex, pageSize)
            }

            return () => {
                if (document.body.contains(script)) {
                    document.body.removeChild(script)
                }
            }
        } else if (window.axios) {
            fetchUsers(pageIndex, pageSize)
        }
    }, [fetchUsers, pageIndex, pageSize])

    // Version avec seulement l'icône (comme dans Category.tsx)
    const columns: ColumnDef<Customer>[] = useMemo(
        () => [
            {
                header: 'Name',
                accessorKey: 'name',
                cell: (props) => {
                    const row = props.row.original
                    return <NameColumn row={row} />
                },
            },
            {
                header: 'Email',
                accessorKey: 'email',
            },
            {
                header: 'Status',
                accessorKey: 'status',
                cell: (props) => {
                    const row = props.row.original
                    const isDeleted = row.archived === true || row.status === 'deleted'
                    
                    let badgeColor = 'bg-emerald-500'
                    let statusText = 'Active'
                    
                    if (isDeleted) {
                        badgeColor = 'bg-gray-500'
                        statusText = 'Deleted'
                    }
                    
                    return (
                        <div className="flex items-center">
                            <Badge className={badgeColor} />
                            <span className="ml-2 rtl:mr-2 capitalize">
                                {statusText}
                            </span>
                        </div>
                    )
                },
            },
            {
                header: 'Last online',
                accessorKey: 'lastOnline',
                cell: (props) => {
                    const row = props.row.original
                    return (
                        <div className="flex items-center">
                            {dayjs.unix(row.lastOnline).format('MM/DD/YYYY')}
                        </div>
                    )
                },
            },
            {
                header: '',
                id: 'actions',
                cell: (props) => {
                    const row = props.row.original
                    const isDeleted = row.archived === true || row.status === 'deleted'
                    
                    return (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => {
                                    if (!isDeleted) {
                                        dispatch(setDrawerOpen())
                                        dispatch(setSelectedCustomer(row))
                                    }
                                }}
                                className="text-blue-600 hover:text-blue-800 cursor-pointer p-1 hover:bg-blue-50 rounded transition-colors duration-200"
                                title="Edit"
                                disabled={isDeleted}
                                style={{ cursor: isDeleted ? 'not-allowed' : 'pointer' }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" 
                                     stroke={isDeleted ? '#9ca3af' : 'currentColor'} strokeWidth="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                            </button>
                            {!isDeleted && (
                                <DeleteButton 
                                    onClick={() => handleDelete(row.id, row.name)}
                                />
                            )}
                        </div>
                    )
                },
            },
        ],
        [handleDelete, dispatch],
    )

    const onPaginationChange = (page: number) => {
        console.log('📄 Page change to:', page)
        const newTableData = cloneDeep(tableData)
        newTableData.pageIndex = page
        dispatch(setTableData(newTableData))
        // Re-fetch data for new page
        fetchUsers(page, pageSize)
    }

    const onSelectChange = (value: number) => {
        console.log('📏 Page size change to:', value)
        const newTableData = cloneDeep(tableData)
        newTableData.pageSize = Number(value)
        newTableData.pageIndex = 1
        dispatch(setTableData(newTableData))
        // Re-fetch data with new page size
        fetchUsers(1, Number(value))
    }

    const onSort = (sort: OnSortParam) => {
        const newTableData = cloneDeep(tableData)
        newTableData.sort = sort
        dispatch(setTableData(newTableData))
    }

    return (
        <>
            <DataTable
                columns={columns}
                data={data}
                skeletonAvatarColumns={[0]}
                skeletonAvatarProps={{ width: 28, height: 28 }}
                loading={loading}
                pagingData={{
                    total: total,
                    pageIndex: tableData.pageIndex as number,
                    pageSize: tableData.pageSize as number,
                }}
                onPaginationChange={onPaginationChange}
                onSelectChange={onSelectChange}
                onSort={onSort}
            />
            <CustomerEditDialog onUpdateSuccess={() => fetchUsers(pageIndex, pageSize)} />
        </>
    )
}

// EXPORT DEFAULT
export default CustomersTable