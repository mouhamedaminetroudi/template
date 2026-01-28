import { forwardRef } from 'react'
import {
    setCustomerList,
    setDrawerClose,
    useAppDispatch,
    useAppSelector,
} from '../store'
import cloneDeep from 'lodash/cloneDeep'
import CustomerForm, { FormikRef, FormModel } from '@/views/demo/CustomerForm'
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'

interface CustomerEditContentProps {
    onUpdateSuccess?: () => void
}

const CustomerEditContent = forwardRef<FormikRef, CustomerEditContentProps>(
    ({ onUpdateSuccess }, ref) => {
        const dispatch = useAppDispatch()

        const customer = useAppSelector(
            (state) => state.crmCustomers.data.selectedCustomer,
        )
        const data = useAppSelector(
            (state) => state.crmCustomers.data.customerList,
        )
        const { id } = customer

        const onFormSubmit = async (values: FormModel) => {
            try {
                const { name, email, img } = values

                const userData = {
                    fullName: name,
                    email: email,
                }

                console.log('Updating user:', id, userData)

                const response = await window.axios.patch(
                    `http://localhost:8000/api/users/${id}`,
                    userData,
                    {
                        headers: {
                            'Content-Type': 'application/merge-patch+json',
                            Accept: 'application/json',
                        },
                    },
                )

                console.log('Update response:', response.data)

                // Update local state
                let newData = cloneDeep(data)
                newData = newData.map((elm) => {
                    if (elm.id === id) {
                        const updatedUser = response.data
                        return {
                            ...elm,
                            name: updatedUser.fullName || name,
                            email: updatedUser.email || email,
                            img: img,
                            status: updatedUser.archived ? 'blocked' : 'active',
                        }
                    }
                    return elm
                })

                dispatch(setCustomerList(newData))
                dispatch(setDrawerClose())

                // Refresh data from API
                console.log('onUpdateSuccess exists?', !!onUpdateSuccess)
                
                if (onUpdateSuccess) {
                    console.log('Calling onUpdateSuccess...')
                    onUpdateSuccess()
                    console.log('onUpdateSuccess called!')
                } else {
                    console.log('onUpdateSuccess is undefined!')
                }

                toast.push(
                    <Notification
                        title={'Successfully updated'}
                        type="success"
                        duration={2500}
                    >
                        User successfully updated
                    </Notification>,
                    {
                        placement: 'top-center',
                    },
                )
            } catch (error) {
                console.error('Error updating user:', error)
                console.error('Error details:', error.response?.data)

                toast.push(
                    <Notification
                        title={'Error'}
                        type="danger"
                        duration={2500}
                    >
                        Failed to update user. Please try again.
                    </Notification>,
                    {
                        placement: 'top-center',
                    },
                )
            }
        }

        return (
            <CustomerForm
                ref={ref}
                customer={customer}
                onFormSubmit={onFormSubmit}
            />
        )
    },
)

CustomerEditContent.displayName = 'CustomerEditContent'

export type { FormikRef }

export default CustomerEditContent