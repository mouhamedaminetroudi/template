import { useState, useRef, forwardRef } from 'react'
import { HiOutlineFilter, HiOutlineSearch } from 'react-icons/hi'
import {
    getProducts,
    setFilterData,
    initialTableData,
    useAppDispatch,
    useAppSelector,
} from '../store'
import { FormItem, FormContainer } from '@/components/ui/Form'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Checkbox from '@/components/ui/Checkbox'
import Radio from '@/components/ui/Radio'
import Drawer from '@/components/ui/Drawer'
import { Field, Form, Formik, FormikProps, FieldProps } from 'formik'
import type { MouseEvent } from 'react'

type FormModel = {
    name: string
    category: string[]
    status: number[]
    productStatus: number
}

type FilterFormProps = {
    onSubmitComplete?: () => void
}

type DrawerFooterProps = {
    onSaveClick: (event: MouseEvent<HTMLButtonElement>) => void
    onCancel: (event: MouseEvent<HTMLButtonElement>) => void
}

const FilterForm = forwardRef<FormikProps<FormModel>, FilterFormProps>(
    ({ onSubmitComplete }, ref) => {
        const dispatch = useAppDispatch()

        const filterData = useAppSelector(
            (state) => state.salesProductList.data.filterData,
        )

        const handleSubmit = (values: FormModel) => {
            onSubmitComplete?.()
            dispatch(setFilterData(values))
            dispatch(getProducts(initialTableData))
        }

        return (
            <Formik
                enableReinitialize
                innerRef={ref}
                initialValues={filterData}
                onSubmit={(values) => {
                    handleSubmit(values)
                }}
            >
                {({ values, touched, errors }) => (
                    <Form>
                        <FormContainer className="space-y-4 sm:space-y-6">
                            <FormItem
                                invalid={errors.name && touched.name}
                                errorMessage={errors.name}
                            >
                                <h6 className="mb-3 sm:mb-4 text-sm sm:text-base">Included text</h6>
                                <Field
                                    type="text"
                                    autoComplete="off"
                                    name="name"
                                    placeholder="Keyword"
                                    component={Input}
                                    prefix={
                                        <HiOutlineSearch className="text-base sm:text-lg" />
                                    }
                                />
                            </FormItem>
                            <FormItem
                                invalid={errors.category && touched.category}
                                errorMessage={errors.category as string}
                            >
                                <h6 className="mb-3 sm:mb-4 text-sm sm:text-base">Product Category</h6>
                                <Field name="category">
                                    {({ field, form }: FieldProps) => (
                                        <>
                                            <Checkbox.Group
                                                vertical
                                                value={values.category}
                                                onChange={(options) =>
                                                    form.setFieldValue(
                                                        field.name,
                                                        options,
                                                    )
                                                }
                                            >
                                                <Checkbox
                                                    className="mb-2 sm:mb-3"
                                                    name={field.name}
                                                    value="bags"
                                                >
                                                    <span className="text-sm sm:text-base">Bags</span>
                                                </Checkbox>
                                                <Checkbox
                                                    className="mb-2 sm:mb-3"
                                                    name={field.name}
                                                    value="cloths"
                                                >
                                                    <span className="text-sm sm:text-base">Cloths</span>
                                                </Checkbox>
                                                <Checkbox
                                                    className="mb-2 sm:mb-3"
                                                    name={field.name}
                                                    value="devices"
                                                >
                                                    <span className="text-sm sm:text-base">Devices</span>
                                                </Checkbox>
                                                <Checkbox
                                                    className="mb-2 sm:mb-3"
                                                    name={field.name}
                                                    value="shoes"
                                                >
                                                    <span className="text-sm sm:text-base">Shoes</span>
                                                </Checkbox>
                                                <Checkbox
                                                    name={field.name}
                                                    value="watches"
                                                >
                                                    <span className="text-sm sm:text-base">Watches</span>
                                                </Checkbox>
                                            </Checkbox.Group>
                                        </>
                                    )}
                                </Field>
                            </FormItem>
                            <FormItem
                                invalid={errors.status && touched.status}
                                errorMessage={errors.status as string}
                            >
                                <h6 className="mb-3 sm:mb-4 text-sm sm:text-base">Stock Status</h6>
                                <Field name="status">
                                    {({ field, form }: FieldProps) => (
                                        <>
                                            <Checkbox.Group
                                                vertical
                                                value={values.status}
                                                onChange={(options) =>
                                                    form.setFieldValue(
                                                        field.name,
                                                        options,
                                                    )
                                                }
                                            >
                                                <Checkbox
                                                    className="mb-2 sm:mb-3"
                                                    name={field.name}
                                                    value={0}
                                                >
                                                    <span className="text-sm sm:text-base">In Stock</span>
                                                </Checkbox>
                                                <Checkbox
                                                    className="mb-2 sm:mb-3"
                                                    name={field.name}
                                                    value={1}
                                                >
                                                    <span className="text-sm sm:text-base">Limited</span>
                                                </Checkbox>
                                                <Checkbox
                                                    className="mb-2 sm:mb-3"
                                                    name={field.name}
                                                    value={2}
                                                >
                                                    <span className="text-sm sm:text-base">Out Of Stock</span>
                                                </Checkbox>
                                            </Checkbox.Group>
                                        </>
                                    )}
                                </Field>
                            </FormItem>
                            <FormItem
                                invalid={
                                    errors.productStatus &&
                                    touched.productStatus
                                }
                                errorMessage={errors.productStatus}
                            >
                                <h6 className="mb-3 sm:mb-4 text-sm sm:text-base">Product Status</h6>
                                <Field name="productStatus">
                                    {({ field, form }: FieldProps) => (
                                        <Radio.Group
                                            vertical
                                            value={values.productStatus}
                                            onChange={(val) =>
                                                form.setFieldValue(
                                                    field.name,
                                                    val,
                                                )
                                            }
                                        >
                                            <Radio value={0} className="mb-2">
                                                <span className="text-sm sm:text-base">Published</span>
                                            </Radio>
                                            <Radio value={1} className="mb-2">
                                                <span className="text-sm sm:text-base">Disabled</span>
                                            </Radio>
                                            <Radio value={2}>
                                                <span className="text-sm sm:text-base">Archive</span>
                                            </Radio>
                                        </Radio.Group>
                                    )}
                                </Field>
                            </FormItem>
                        </FormContainer>
                    </Form>
                )}
            </Formik>
        )
    },
)

const DrawerFooter = ({ onSaveClick, onCancel }: DrawerFooterProps) => {
    return (
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 w-full">
            <Button 
                size="sm" 
                onClick={onCancel}
                className="w-full sm:w-auto"
            >
                Cancel
            </Button>
            <Button 
                size="sm" 
                variant="solid" 
                onClick={onSaveClick}
                className="w-full sm:w-auto"
            >
                Apply Filter
            </Button>
        </div>
    )
}

const ProductFilter = () => {
    const formikRef = useRef<FormikProps<FormModel>>(null)

    const [isOpen, setIsOpen] = useState(false)

    const openDrawer = () => {
        setIsOpen(true)
    }

    const onDrawerClose = () => {
        setIsOpen(false)
    }

    const formSubmit = () => {
        formikRef.current?.submitForm()
    }

    return (
        <>
            <Button
                size="sm"
                className="w-full sm:w-auto"
                icon={<HiOutlineFilter />}
                onClick={() => openDrawer()}
            >
                <span className="hidden xs:inline">Filter</span>
                <span className="xs:hidden">Filter</span>
            </Button>
            <Drawer
                title="Filter Products"
                isOpen={isOpen}
                footer={
                    <DrawerFooter
                        onCancel={onDrawerClose}
                        onSaveClick={formSubmit}
                    />
                }
                onClose={onDrawerClose}
                onRequestClose={onDrawerClose}
                width={320}
                className="sm:w-96"
            >
                <FilterForm ref={formikRef} onSubmitComplete={onDrawerClose} />
            </Drawer>
        </>
    )
}

FilterForm.displayName = 'FilterForm'

export default ProductFilter