import { useRef, useState } from 'react'
import Button from '@/components/ui/Button'
import Drawer from '@/components/ui/Drawer'
import {
    getCustomers,
    setTableData,
    setFilterData,
    useAppDispatch,
    useAppSelector,
} from '../store'
import CustomerTableSearch from './CustomerTableSearch'
import CustomerTableFilter from './CustomerTableFilter'
import CustomerForm, { FormikRef, FormModel } from '@/views/demo/CustomerForm'
import cloneDeep from 'lodash/cloneDeep'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'
import type { TableQueries } from '@/@types/common'

// ADD THIS PROP
interface CustomersTableToolsProps {
    onUserCreated?: () => void
}

const CustomersTableTools = ({ onUserCreated }: CustomersTableToolsProps) => {
    const dispatch = useAppDispatch()
    const [drawerOpen, setDrawerOpen] = useState(false)
    const formikRef = useRef<FormikRef>(null)

    const inputRef = useRef<HTMLInputElement>(null)

    const tableData = useAppSelector(
        (state) => state.crmCustomers.data.tableData,
    )

    const handleInputChange = (val: string) => {
        const newTableData = cloneDeep(tableData)
        newTableData.query = val
        newTableData.pageIndex = 1
        if (typeof val === 'string' && val.length > 1) {
            fetchData(newTableData)
        }

        if (typeof val === 'string' && val.length === 0) {
            fetchData(newTableData)
        }
    }

    const fetchData = (data: TableQueries) => {
        dispatch(setTableData(data))
        dispatch(getCustomers(data))
    }

    const onClearAll = () => {
        const newTableData = cloneDeep(tableData)
        newTableData.query = ''
        if (inputRef.current) {
            inputRef.current.value = ''
        }
        dispatch(setFilterData({ status: '' }))
        fetchData(newTableData)
    }

    const handleOpenDrawer = () => {
        setDrawerOpen(true)
    }

    const handleCloseDrawer = () => {
        setDrawerOpen(false)
    }

    const onFormSubmit = async (values: FormModel) => {
        try {
            const { name, email, password } = values

            const userData = {
                username: email.split('@')[0] + Date.now(),
                fullName: name,
                email: email,
                password: password || 'Password123!',
                status: 2,
                addresses: []
            }

            console.log('Creating user:', userData)

            const response = await fetch('http://localhost:8000/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            })

            const responseData = await response.json()

            if (!response.ok) {
                const errorMessage = responseData?.error?.message || responseData?.message || 'Failed to add user'
                throw new Error(errorMessage)
            }

            console.log('✅ User created successfully:', responseData)

            handleCloseDrawer()

            toast.push(
                <Notification
                    title={'Successfully created'}
                    type="success"
                    duration={2500}
                >
                    User successfully created
                </Notification>,
                {
                    placement: 'top-center',
                },
            )

            // CALL PARENT REFRESH
            setTimeout(() => {
                console.log('🔄 Calling parent refresh...')
                if (onUserCreated) {
                    onUserCreated()
                }
            }, 1000)

        } catch (error) {
            console.error('Error creating user:', error)

            toast.push(
                <Notification
                    title={'Error'}
                    type="danger"
                    duration={2500}
                >
                    Failed to create user. Please try again.
                </Notification>,
                {
                    placement: 'top-center',
                },
            )
        }
    }

    const onDrawerSubmit = () => {
        formikRef.current?.submitForm()
    }

    // Empty customer for new form
    const newCustomer = {
        id: '',
        name: '',
        email: '',
        img: '',
        password: '',
        status: 'active',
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
    }

    return (
        <>
            <div className="md:flex items-center justify-between">
                <div className="md:flex items-center gap-4">
                    <CustomerTableSearch
                        ref={inputRef}
                        onInputChange={handleInputChange}
                    />
                    <CustomerTableFilter />
                </div>
                <div className="mb-4 flex gap-2">
                    <Button 
                        size="sm" 
                        variant="solid" 
                        onClick={handleOpenDrawer}
                    >
                        Add User
                    </Button>
                    <Button size="sm" onClick={onClearAll}>
                        Clear All
                    </Button>
                </div>
            </div>

            <Drawer
                title="Add New Customer"
                isOpen={drawerOpen}
                footer={
                    <div className="text-right w-full">
                        <Button size="sm" className="mr-2" onClick={handleCloseDrawer}>
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            variant="solid"
                            onClick={onDrawerSubmit}
                        >
                            Submit
                        </Button>
                    </div>
                }
                onClose={handleCloseDrawer}
                onRequestClose={handleCloseDrawer}
            >
                <CustomerForm
                    ref={formikRef}
                    customer={newCustomer}
                    onFormSubmit={onFormSubmit}
                />
            </Drawer>
        </>
    )
}

export default CustomersTableTools